import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { In, IsNull, MoreThan } from 'typeorm';

// Config and Database
import config from '../config/env';
import { AppDataSource } from '../config/database';

// Models
import { User, Client, UserRole } from '../models';

// Utils
import {
  generateAccessToken,
  generateRefreshToken,
  TokenPayload,
  verifyRefreshToken
} from '../utils/jwt';
import {
  BadRequestError,
  UnauthorizedError,
  NotFoundError,
  ValidationError
} from '../utils/errors';

// Types
import { AuthenticatedRequest } from '../middlewares/auth';
import {
  EmailService,
  EmailConfig,
  EmailTemplates
} from '../types/email.types';

// Email Service
// Using dynamic import with type assertion
let emailService: EmailService;

try {
  // @ts-ignore - Dynamic import with fallback
  emailService = require('../services/email.service');
} catch (error) {
  console.warn('Email service module not found. Using mock implementation.');
  emailService = {
    sendEmail: async () => {
      console.warn('Email service not properly configured');
    },
    emailTemplates: {
      passwordReset: () => ({ subject: '', html: '' }),
      emailVerification: () => ({ subject: '', html: '' })
    }
  };
}

const { sendEmail, emailTemplates } = emailService;

// Type guard for email config
const isEmailConfig = (config: any): config is EmailConfig => {
  return config?.smtp?.from && config?.appName;
};

// Validate and get email config
const getEmailConfig = (): EmailConfig => {
  if (!isEmailConfig(config)) {
    throw new Error('SMTP configuration is missing required properties');
  }
  return config;
};

const emailConfig = getEmailConfig();

const userRepository = AppDataSource.getRepository(User);
const clientRepository = AppDataSource.getRepository(Client);

// Default app name to use if config.appName is not available
const DEFAULT_APP_NAME = 'Our Application';

// Helper function to handle validation errors
const handleValidationErrors = (req: Request) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages: Record<string, string[]> = {};
    errors.array().forEach((error: any) => {
      const param = error.param || '_error';
      if (!errorMessages[param]) {
        errorMessages[param] = [];
      }
      errorMessages[param].push(error.msg);
    });
    throw new ValidationError(errorMessages);
  }
};

// Register a new user
export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    handleValidationErrors(req);

    const { email, password, firstName, lastName, companyName } = req.body as {
      email?: string;
      password?: string;
      firstName?: string;
      lastName?: string;
      companyName?: string;
    };

    if (!email || !password || !firstName || !lastName) {
      throw new BadRequestError('Missing required fields');
    }

    // Check if user already exists
    const existingUser = await userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new BadRequestError('Email already in use');
    }

    // Start transaction
    await AppDataSource.transaction(async (transactionalEntityManager) => {
      // Create client
      if (!companyName) {
        throw new BadRequestError('Company name is required');
      }
      const client = new Client();
      client.companyName = companyName;
      await transactionalEntityManager.save(Client, client);

      // Create user
      const user = new User();
      if (!email) {
        throw new BadRequestError('Email is required');
      }
      user.email = email;
      user.firstName = firstName || null;
      user.lastName = lastName || null;
      user.role = UserRole.CLIENT;
      user.client = client;
      if (!password) {
        throw new BadRequestError('Password is required');
      }
      await user.setPassword(password);

      // Generate verification token
      const verificationToken = uuidv4();
      user.emailVerificationToken = verificationToken;
      user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      await transactionalEntityManager.save(User, user);

      // Generate tokens
      const tokenPayload: TokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
      };

      const accessToken = generateAccessToken(tokenPayload);
      const refreshToken = generateRefreshToken(tokenPayload);

      // Send verification email
      const verificationUrl = `${config.frontendUrl || 'http://localhost:3000'}/verify-email?token=${user.emailVerificationToken}`;
      const emailConfig = getEmailConfig();
      const emailContent = emailTemplates.emailVerification(
        `${user.firstName || 'User'} ${user.lastName || ''}`.trim(),
        verificationUrl,
        emailConfig.appName
      );
      await sendEmail({
        to: user.email || '',
        subject: emailContent.subject,
        html: emailContent.html,
        from: emailConfig.smtp.from
      });

      // Set HTTP-only cookies
      res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: config.isProduction,
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000, // 15 minutes
      });

      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: config.isProduction,
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      // Don't send sensitive data in response
      const { passwordHash, ...userWithoutPassword } = user;

      res.status(201).json({
        status: 'success',
        data: {
          user: userWithoutPassword,
          accessToken,
        },
      });
    });
  } catch (error) {
    next(error);
  }
};

// Login user
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    handleValidationErrors(req);

    const { email, password } = req.body as { email?: string; password?: string };
    if (!email || !password) {
      throw new BadRequestError('Email and password are required');
    }

    // Find user by email
    const user = await userRepository.findOne({
      where: { email },
      relations: ['client', 'dashboardPreferences'],
    });

    // Check if user exists and password is correct
    if (!user || !(await user.validatePassword(password))) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Check if user is active
    if (!user.isActive) {
      throw new UnauthorizedError('Account is deactivated');
    }

    // Update last login
    user.lastLogin = new Date();
    await userRepository.save(user);

    // Ensure email exists before creating token
    if (!user.email) {
      throw new Error('User email is required for authentication');
    }

    // Generate tokens
    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email, // Now TypeScript knows this is a string
      role: user.role,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Set HTTP-only cookies
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: config.isProduction,
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: config.isProduction,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Don't send sensitive data in response
    const { passwordHash, ...userWithoutPassword } = user;

    res.status(200).json({
      status: 'success',
      data: {
        user: userWithoutPassword,
        accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Refresh access token
export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body as { refreshToken?: string };

    if (!refreshToken) {
      throw new BadRequestError('Refresh token is required');
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Find user
    const user = await userRepository.findOne({
      where: { id: decoded.userId },
      relations: ['client', 'dashboardPreferences'],
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedError('User not found or inactive');
    }

    if (!user.email) {
      throw new Error('User email is required');
    }

    // Generate new access token
    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,  // Now TypeScript knows this is a string
      role: user.role,
    };

    const accessToken = generateAccessToken(tokenPayload);

    // Set new access token in cookie
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: config.isProduction,
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.status(200).json({
      status: 'success',
      data: {
        accessToken,
      },
    });
  } catch (error) {
    next(new UnauthorizedError('Invalid refresh token'));
  }
};

// Logout user
export const logout = async (req: Request, res: Response): Promise<void> => {
  // Clear cookies
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');

  res.status(200).json({
    status: 'success',
    message: 'Successfully logged out',
  });
};

// Get current user
export const getMe = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new UnauthorizedError('Not authenticated');
    }

    // Get fresh user data
    const user = await userRepository.findOne({
      where: { id: req.user.id },
      relations: ['client', 'dashboardPreferences'],
      select: ['id', 'email', 'firstName', 'lastName', 'role', 'isActive', 'createdAt', 'updatedAt'],
    });

    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    res.status(200).json({
      status: 'success',
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Update user profile
export const updateProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new UnauthorizedError('Not authenticated');
    }

    const { currentPassword, newPassword, firstName, lastName, email } = req.body;
    const userId = req.user.id;

    const user = await userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Update password if currentPassword and newPassword are provided
    if (currentPassword && newPassword) {
      if (!user.password) {
        throw new BadRequestError('No password set for this account');
      }
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        throw new BadRequestError('Current password is incorrect');
      }
      user.password = await bcrypt.hash(newPassword, 10);
    }

    // Update user details
    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;

    // Handle email update
    if (email && email !== user.email) {
      user.email = email;
      user.isEmailVerified = false;
      user.emailVerificationToken = uuidv4();

      // Send verification email
      const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
      const { subject, html } = emailTemplates.emailVerification(
        user.firstName || 'User',
        `${clientUrl}/verify-email?token=${user.emailVerificationToken}`,
        process.env.APP_NAME || DEFAULT_APP_NAME
      );

      await sendEmail({
        to: email,
        subject,
        html,
        from: emailConfig.smtp.from,
      });
    }

    await userRepository.save(user);

    // Return updated user data (excluding sensitive fields)
    const { password, refreshToken, resetPasswordToken, resetPasswordExpires, emailVerificationToken, ...userData } = user;

    res.status(200).json({
      status: 'success',
      data: {
        user: userData,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Forgot password
export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    handleValidationErrors(req);

    const { email } = req.body as { email?: string };
    if (!email) {
      throw new BadRequestError('Email is required');
    }

    const user = await userRepository.findOne({ where: { email } });
    if (!user) {
      return res.status(200).json({ message: 'If your email exists in our system, you will receive a password reset link' });
    }

    const resetToken = uuidv4();
    const resetTokenExpires = new Date(Date.now() + 3600000); // 1 hour

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = resetTokenExpires;
    await userRepository.save(user);

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
    const resetUrl = `${clientUrl}/reset-password?token=${resetToken}`;
    
    if (!user.email) {
      throw new Error('User email is not available');
    }
    
    const { subject, html } = emailTemplates.passwordReset(
      user.firstName || 'User',
      resetUrl,
      process.env.APP_NAME || DEFAULT_APP_NAME
    );

    await sendEmail({
      to: user.email,
      subject,
      html,
      from: config.smtp.from,
    });

    res.status(200).json({
      status: 'success',
      message: 'If an account with that email exists, a password reset link has been sent',
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Update user
export const updateUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    handleValidationErrors(req);

    const { id } = req.params;
    const { role, isActive, email } = req.body as {
      role?: UserRole;
      isActive?: boolean;
      email?: string;
    };

    if (!req.user) {
      throw new UnauthorizedError('User not authenticated');
    }

    const user = await userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Update user fields if provided
    if (role) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;
    if (email) user.email = email;

    // Save the updated user
    await userRepository.save(user);

    // Send email notification about the update if email exists
    if (user.email) {
      try {
        await sendEmail({
          to: user.email,
          subject: 'Account Update',
          html: 'Your account information has been updated.',
          from: emailConfig.smtp.from
        });
      } catch (emailError) {
        console.error('Failed to send update notification email:', emailError);
        // Continue even if email fails
      }
    }

    // Get updated user with relations
    const updatedUser = await userRepository.findOne({
      where: { id: user.id },
      relations: ['client', 'dashboardPreferences'],
      select: ['id', 'email', 'firstName', 'lastName', 'role', 'isActive', 'createdAt', 'updatedAt'],
    });

    res.status(200).json({
      status: 'success',
      data: {
        user: updatedUser,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Admin: Delete user
export const deleteUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params as { id?: string };

    // Don't allow deleting the current user
    if (req.user && req.user.id === id) {
      throw new BadRequestError('You cannot delete your own account');
    }

    if (!id) {
      throw new BadRequestError('User ID is required');
    }

    // Use soft delete
    const result = await userRepository.softDelete(id);

    if (result.affected === 0) {
      throw new NotFoundError('User not found');
    }

    res.status(204).json({
      status: 'success',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};
