import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../../.env') });

const env = process.env.NODE_ENV || 'development';
const isProduction = env === 'production';

export interface DatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  logging: boolean;
  synchronize: boolean;
}

export interface JWTConfig {
  secret: string;
  expiresIn: string;
  refreshSecret: string;
  refreshExpiresIn: string;
}

export interface SMTPConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

export interface GoogleConfig {
  clientId: string;
  clientSecret: string;
  callbackURL: string;
}

export interface SessionConfig {
  secret: string;
  maxAge: number;
}

export interface AppConfig {
  env: string;
  isProduction: boolean;
  appName: string;
  port: number;
  db: DatabaseConfig;
  jwt: JWTConfig;
  smtp: SMTPConfig;
  google: GoogleConfig;
  session: SessionConfig;
  frontendUrl: string;
  apiUrl: string;
}

const config: AppConfig = {
  env,
  isProduction,
  appName: process.env.APP_NAME || 'CRM Marketing Agency',
  port: parseInt(process.env.PORT || '5000', 10),
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'crm_user',
    password: process.env.DB_PASSWORD || 'securepassword',
    database: process.env.DB_NAME || 'crm_marketing_agency',
    logging: process.env.DB_LOGGING === 'true',
    synchronize: process.env.DB_SYNC === 'true',
  } as DatabaseConfig,
  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m', // 15 minutes
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-key',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d', // 7 days
  } as JWTConfig,
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || 'user@example.com',
    pass: process.env.SMTP_PASS || 'password',
    from: process.env.SMTP_FROM || 'noreply@crm-marketing-agency.com',
  } as SMTPConfig,
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback',
  } as GoogleConfig,
  session: {
    secret: process.env.SESSION_SECRET || 'your-session-secret',
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  apiUrl: process.env.API_URL || 'http://localhost:5000',
} as const;

export default config;
