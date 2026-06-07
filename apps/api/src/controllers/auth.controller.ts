import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';
import { registerSchema, loginSchema, verifyEmailSchema, forgotPasswordSchema, resetPasswordSchema, refreshTokenSchema } from '../validators/auth.validator';
import { HttpStatus } from '../utils/errors';
import passport from '../config/passport';
import env from '../config/env';

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = registerSchema.parse(req.body);
    const result = await authService.register(data.email, data.password, data.firstName, data.lastName);
    res.status(HttpStatus.CREATED).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = loginSchema.parse(req.body);
    const result = await authService.login(data.email, data.password);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function logout(_req: Request, res: Response): Promise<void> {
  res.clearCookie('refreshToken');
  res.json({ success: true, message: 'Logged out successfully' });
}

export async function refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = refreshTokenSchema.parse(req.body);
    const result = await authService.refreshToken(data.refreshToken);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function verifyEmail(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = verifyEmailSchema.parse(req.params);
    await authService.verifyEmail(data.token);
    res.json({ success: true, message: 'Email verified successfully' });
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = forgotPasswordSchema.parse(req.body);
    await authService.forgotPassword(data.email);
    res.json({ success: true, message: 'If the email exists, a reset link has been sent' });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = resetPasswordSchema.parse(req.body);
    await authService.resetPassword(data.token, data.password);
    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    next(error);
  }
}

export async function verifyEmailWithCode(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, code } = req.body;
    if (!email || !code) {
      res.status(400).json({ success: false, error: 'Email and code are required' });
      return;
    }
    await authService.verifyEmailWithCode(email, code);
    res.json({ success: true, message: 'Email verified successfully' });
  } catch (error) {
    next(error);
  }
}

export async function resendVerificationCode(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ success: false, error: 'Email is required' });
      return;
    }
    await authService.resendVerificationCode(email);
    res.json({ success: true, message: 'Verification code sent' });
  } catch (error) {
    next(error);
  }
}

export function googleAuth(req: Request, res: Response, next: NextFunction): void {
  passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
}

export function googleCallback(req: Request, res: Response, next: NextFunction): void {
  passport.authenticate('google', { session: false }, async (err: unknown, profile: any) => {
    if (err) return next(err);
    try {
      const result = await authService.handleOAuthCallback(
        profile.provider, profile.providerId, profile.email, profile.firstName, profile.lastName, profile.avatarUrl,
      );
      const params = new URLSearchParams({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      }).toString();
      res.redirect(`${env.FRONTEND_URL}/auth/callback?${params}`);
    } catch (error) {
      next(error);
    }
  })(req, res, next);
}

export function githubAuth(req: Request, res: Response, next: NextFunction): void {
  passport.authenticate('github', { scope: ['user:email'] })(req, res, next);
}

export function githubCallback(req: Request, res: Response, next: NextFunction): void {
  passport.authenticate('github', { session: false }, async (err: unknown, profile: any) => {
    if (err) return next(err);
    try {
      const result = await authService.handleOAuthCallback(
        profile.provider, profile.providerId, profile.email, profile.firstName, profile.lastName, profile.avatarUrl,
      );
      const params = new URLSearchParams({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      }).toString();
      res.redirect(`${env.FRONTEND_URL}/auth/callback?${params}`);
    } catch (error) {
      next(error);
    }
  })(req, res, next);
}
