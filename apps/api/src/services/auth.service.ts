import crypto from 'crypto';
import prisma from '../config/database';
import { hashPassword, comparePassword } from '../utils/password';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { generateToken, generateAuthTokens } from '../utils/helpers';
import { UnauthorizedError, ConflictError, NotFoundError, TooManyRequestsError, AppError } from '../utils/errors';
import { AuthPayload, AuthTokens, UserProfile } from '@electron-marketplace/types';
import { sendVerificationCodeEmail, sendPasswordResetEmail, sendWelcomeEmail } from './email.service';
import env from '../config/env';

function generateVerificationCode(): string {
  return crypto.randomInt(100000, 999999).toString();
}

const CODE_EXPIRY_MS = 60 * 1000; // 1 minute
const RESEND_COOLDOWN_MS = 60 * 1000; // 1 minute

function toUserProfile(user: any): UserProfile {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    role: user.role,
    emailVerified: user.emailVerified,
    loyaltyPoints: user.loyaltyPoints,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function register(
  email: string,
  password: string,
  firstName?: string,
  lastName?: string,
): Promise<AuthTokens> {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ConflictError('Email already registered');

  const passwordHash = await hashPassword(password);
  const referralCode = generateToken(6).substring(0, 8);
  const code = generateVerificationCode();
  const now = new Date();

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      firstName,
      lastName,
      emailVerifyCode: code,
      emailVerifyCodeExpiresAt: new Date(now.getTime() + CODE_EXPIRY_MS),
      emailVerificationLastSentAt: now,
      referralCode,
    },
  });

  await sendVerificationCodeEmail(email, code);
  return {
    accessToken: signAccessToken({ userId: user.id, role: user.role, email: user.email }),
    refreshToken: signRefreshToken({ userId: user.id, role: user.role, email: user.email }),
    user: toUserProfile(user),
  };
}

export async function login(email: string, password: string): Promise<AuthTokens> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.passwordHash) throw new UnauthorizedError('Invalid credentials');
  if (user.isBanned) throw new UnauthorizedError('Account is banned');

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) throw new UnauthorizedError('Invalid credentials');

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  return {
    accessToken: signAccessToken({ userId: user.id, role: user.role, email: user.email }),
    refreshToken: signRefreshToken({ userId: user.id, role: user.role, email: user.email }),
    user: toUserProfile(user),
  };
}

export async function refreshToken(token: string): Promise<AuthTokens> {
  const payload = verifyRefreshToken(token);
  const user = await prisma.user.findUnique({ where: { id: payload.userId } });
  if (!user || user.isBanned) throw new UnauthorizedError('Invalid token');

  return {
    accessToken: signAccessToken({ userId: user.id, role: user.role, email: user.email }),
    refreshToken: signRefreshToken({ userId: user.id, role: user.role, email: user.email }),
    user: toUserProfile(user),
  };
}

export async function verifyEmail(token: string): Promise<void> {
  const user = await prisma.user.findFirst({ where: { emailVerifyToken: token } });
  if (!user) throw new NotFoundError('Invalid verification token');

  await prisma.user.update({
    where: { id: user.id },
    data: {
      emailVerified: true,
      emailVerifyToken: null,
    },
  });

  await sendWelcomeEmail(user.email, user.firstName || user.email);
}

export async function verifyEmailWithCode(email: string, code: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new NotFoundError('User not found');
  if (user.emailVerified) throw new AppError(400, 'Email already verified');
  if (!user.emailVerifyCode || user.emailVerifyCode !== code) throw new AppError(400, 'Invalid verification code');
  if (!user.emailVerifyCodeExpiresAt || user.emailVerifyCodeExpiresAt < new Date()) {
    throw new AppError(400, 'Verification code has expired. Request a new one.');
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      emailVerified: true,
      emailVerifyCode: null,
      emailVerifyCodeExpiresAt: null,
    },
  });

  await sendWelcomeEmail(user.email, user.firstName || user.email);
}

export async function resendVerificationCode(email: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new NotFoundError('User not found');
  if (user.emailVerified) throw new AppError(400, 'Email already verified');

  const now = new Date();
  if (user.emailVerificationLastSentAt) {
    const elapsed = now.getTime() - user.emailVerificationLastSentAt.getTime();
    if (elapsed < RESEND_COOLDOWN_MS) {
      const remaining = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
      throw new TooManyRequestsError(`Veuillez attendre ${remaining} seconde${remaining > 1 ? 's' : ''} avant de demander un nouveau code`);
    }
  }

  const code = generateVerificationCode();
  await prisma.user.update({
    where: { id: user.id },
    data: {
      emailVerifyCode: code,
      emailVerifyCodeExpiresAt: new Date(now.getTime() + CODE_EXPIRY_MS),
      emailVerificationLastSentAt: now,
    },
  });

  await sendVerificationCodeEmail(email, code);
}

export async function forgotPassword(email: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return;

  const resetToken = generateToken();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await prisma.passwordResetToken.create({
    data: {
      token: resetToken,
      userId: user.id,
      expiresAt,
    },
  });

  await sendPasswordResetEmail(email, resetToken);
}

export async function resetPassword(token: string, newPassword: string): Promise<void> {
  const resetToken = await prisma.passwordResetToken.findUnique({ where: { token } });
  if (!resetToken || resetToken.used || resetToken.expiresAt < new Date()) {
    throw new AppError(400, 'Invalid or expired reset token');
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetToken.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { used: true },
    }),
  ]);
}

export async function handleOAuthCallback(
  provider: string,
  providerId: string,
  email?: string,
  firstName?: string,
  lastName?: string,
  avatarUrl?: string,
): Promise<AuthTokens> {
  const existingAccount = await prisma.oAuthAccount.findUnique({
    where: { provider_providerId: { provider, providerId } },
    include: { user: true },
  });

  if (existingAccount) {
    const user = existingAccount.user;
    if (user.isBanned) throw new UnauthorizedError('Account is banned');
    return {
      accessToken: signAccessToken({ userId: user.id, role: user.role, email: user.email }),
      refreshToken: signRefreshToken({ userId: user.id, role: user.role, email: user.email }),
      user: toUserProfile(user),
    };
  }

  let user = email ? await prisma.user.findUnique({ where: { email } }) : null;

  if (!user) {
    user = await prisma.user.create({
      data: {
        email: email || `${providerId}@${provider}.oauth`,
        firstName,
        lastName,
        avatarUrl,
        emailVerified: true,
        referralCode: generateToken(6).substring(0, 8),
      },
    });
  }

  await prisma.oAuthAccount.create({
    data: { provider, providerId, userId: user.id },
  });

  return {
    accessToken: signAccessToken({ userId: user.id, role: user.role, email: user.email }),
    refreshToken: signRefreshToken({ userId: user.id, role: user.role, email: user.email }),
    user: toUserProfile(user),
  };
}
