import jwt, { SignOptions, VerifyOptions } from 'jsonwebtoken';
import config from '../config/env';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

const signOptions: SignOptions = {
  algorithm: 'HS256', // Use HS256 as the default algorithm
};

export const generateAccessToken = (payload: Omit<TokenPayload, 'iat' | 'exp'>): string => {
  return jwt.sign(
    payload,
    config.jwt.secret,
    {
      ...signOptions,
      expiresIn: config.jwt.expiresIn,
    } as SignOptions
  );
};

export const generateRefreshToken = (payload: Omit<TokenPayload, 'iat' | 'exp'>): string => {
  return jwt.sign(
    payload,
    config.jwt.refreshSecret,
    {
      ...signOptions,
      expiresIn: config.jwt.refreshExpiresIn,
    } as SignOptions
  );
};

export const verifyAccessToken = (token: string): TokenPayload => {
  return jwt.verify(token, config.jwt.secret, signOptions as VerifyOptions) as TokenPayload;
};

export const verifyRefreshToken = (token: string): TokenPayload => {
  return jwt.verify(token, config.jwt.refreshSecret, signOptions as VerifyOptions) as TokenPayload;
};

export const getTokenFromHeader = (authHeader: string | undefined): string | null => {
  if (!authHeader) return null;
  
  const parts = authHeader.split(' ');
  if (parts.length === 2 && /^Bearer$/i.test(parts[0])) {
    return parts[1];
  }
  
  return null;
};
