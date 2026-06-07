import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import { sanitizeHtml } from '@electron-marketplace/utils';
import { AuthPayload } from '@electron-marketplace/types';
import { signAccessToken, signRefreshToken } from './jwt';

export function generateToken(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex');
}

export function generateUUID(): string {
  return uuidv4();
}

export function sanitize(input: string): string {
  return sanitizeHtml(input);
}

export function generateAuthTokens(payload: AuthPayload) {
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  return { accessToken, refreshToken };
}

export function calculatePagination(page: number = 1, limit: number = 20) {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(Math.max(1, limit), 100);
  const skip = (safePage - 1) * safeLimit;
  return { skip, take: safeLimit, page: safePage, limit: safeLimit };
}

export function calculateTotalPages(total: number, limit: number): number {
  return Math.ceil(total / limit);
}

export function calculateTax(amount: number, rate: number = 20): number {
  return (amount * rate) / 100;
}
