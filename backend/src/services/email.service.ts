import nodemailer from 'nodemailer';
import config from '../config/env';

// Define SMTP config type
type AppConfig = {
  smtp: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    pass: string;
    from: string;
  };
  appName: string;
};

// Create a test account for development
const createTestAccount = async () => {
  if (process.env.NODE_ENV === 'test') {
    const testAccount = await nodemailer.createTestAccount();
    return {
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    };
  }
  
  // Production/development SMTP settings
  const appConfig = config as unknown as AppConfig;
  return {
    host: appConfig.smtp.host,
    port: appConfig.smtp.port,
    secure: appConfig.smtp.secure,
    auth: {
      user: appConfig.smtp.user,
      pass: appConfig.smtp.pass,
    },
  };
};

// Create reusable transporter object using the default SMTP transport
const createTransporter = async () => {
  const smtpConfig = await createTestAccount();
  return nodemailer.createTransport(smtpConfig);
};

interface SendEmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

export const sendEmail = async (options: SendEmailOptions): Promise<any> => {
  try {
    const transporter = await createTransporter();
    
    // Send mail with defined transport object
    const info = await transporter.sendMail({
      from: `\"${(config as unknown as AppConfig).appName}\" <${(config as unknown as AppConfig).smtp.from}>`,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    });

    console.log('Message sent: %s', info.messageId);
    
    // Preview only available when sending through an Ethereal account
    if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
      console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    }
    
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send email');
  }
};

// Email templates
export const emailTemplates = {
  passwordReset: (name: string, resetUrl: string) => ({
    subject: 'Password Reset Request',
    text: `Hello ${name},\n\nYou requested a password reset. Please click on the following link to reset your password:\n\n${resetUrl}\n\nIf you did not request this, please ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Password Reset Request</h2>
        <p>Hello ${name},</p>
        <p>You requested a password reset. Please click the button below to reset your password:</p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
            Reset Password
          </a>
        </p>
        <p>Or copy and paste this link into your browser:</p>
        <p><a href="${resetUrl}">${resetUrl}</a></p>
        <p>If you did not request this, please ignore this email.</p>
        <p>Best regards,<br/>${(config as unknown as AppConfig).appName} Team</p>
      </div>
    `,
  }),
  
  emailVerification: (name: string, verificationUrl: string) => ({
    subject: 'Verify Your Email Address',
    text: `Hello ${name},\n\nThank you for registering. Please verify your email address by clicking on the following link:\n\n${verificationUrl}\n\nIf you did not create an account, please ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Verify Your Email Address</h2>
        <p>Hello ${name},</p>
        <p>Thank you for registering. Please verify your email address by clicking the button below:</p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
            Verify Email
          </a>
        </p>
        <p>Or copy and paste this link into your browser:</p>
        <p><a href="${verificationUrl}">${verificationUrl}</a></p>
        <p>If you did not create an account, please ignore this email.</p>
        <p>Best regards,<br/>${(config as unknown as AppConfig).appName} Team</p>
      </div>
    `,
  }),
};
