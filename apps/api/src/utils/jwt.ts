import jwt from 'jsonwebtoken';
import { AuthPayload, JwtPayload } from '@electron-marketplace/types';
import env from '../config/env';
import { UnauthorizedError } from './errors';

const secret = env.JWT_ACCESS_SECRET;
const refreshSecret = env.JWT_REFRESH_SECRET;

export function signAccessToken(payload: AuthPayload): string {
  return jwt.sign(payload, secret, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  });
}

export function signRefreshToken(payload: AuthPayload): string {
  return jwt.sign(payload, refreshSecret, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });
}

export function verifyAccessToken(token: string): AuthPayload {
  try {
    const decoded = jwt.verify(token, secret) as JwtPayload;
    return {
      userId: decoded.userId,
      role: decoded.role,
      email: decoded.email,
    };
  } catch {
    throw new UnauthorizedError('Invalid or expired access token');
  }
}

export function verifyRefreshToken(token: string): AuthPayload {
  try {
    const decoded = jwt.verify(token, refreshSecret) as JwtPayload;
    return {
      userId: decoded.userId,
      role: decoded.role,
      email: decoded.email,
    };
  } catch {
    throw new UnauthorizedError('Invalid or expired refresh token');
  }
}

export function decodeToken(token: string): JwtPayload | null {
  try {
    return jwt.decode(token) as JwtPayload;
  } catch {
    return null;
  }
}
