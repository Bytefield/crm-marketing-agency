import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, TokenPayload } from '../utils/jwt';
import { AppDataSource } from '../config/database';
import { User } from '../models';
import { UnauthorizedError, ForbiddenError } from '../utils/errors';

export interface AuthenticatedRequest extends Request {
  user?: User;
  token?: TokenPayload;
}

/**
 * Middleware to authenticate requests using JWT
 */
export const authenticateJWT = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.cookies?.accessToken || 
                 req.headers.authorization?.split(' ')[1] || 
                 req.query.token;

    if (!token) {
      throw new UnauthorizedError('No authentication token provided');
    }

    const decoded = verifyAccessToken(token as string);
    const userRepository = AppDataSource.getRepository(User);
    
    const user = await userRepository.findOne({
      where: { id: decoded.userId },
      relations: ['client', 'dashboardPreferences']
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedError('User not found or inactive');
    }

    // Attach user and token to request object
    req.user = user;
    req.token = decoded;
    
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to check if user has required roles
 */
export const authorize = (roles: string | string[] = []) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const userRole = req.user.role;
    const rolesArray = Array.isArray(roles) ? roles : [roles];
    
    if (rolesArray.length && !rolesArray.includes(userRole)) {
      throw new ForbiddenError('Insufficient permissions');
    }

    next();
  };
};

/**
 * Middleware to check if user is the owner of the resource or has admin role
 */
export const authorizeOwnerOrAdmin = (paramName = 'id') => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    // Allow admin to access any resource
    if (req.user.role === 'admin') {
      return next();
    }

    // For non-admin users, check if they own the resource
    const resourceId = req.params[paramName];
    
    // If the resource is the user's own profile
    if (resourceId === req.user.id) {
      return next();
    }

    // If the resource belongs to the user's client (for client users)
    if (req.user.client && req.user.client.id === resourceId) {
      return next();
    }

    throw new ForbiddenError('You do not have permission to access this resource');
  };
};
