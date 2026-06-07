import rateLimit from 'express-rate-limit';
import { TooManyRequestsError } from '../utils/errors';

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res) => {
    throw new TooManyRequestsError('Too many requests, please try again later');
  },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res) => {
    throw new TooManyRequestsError('Too many auth attempts, please try again later');
  },
});

export const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res) => {
    throw new TooManyRequestsError('Too many requests, please try again later');
  },
});
