import { UserRole } from './common';

export interface UserProfile {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  bio: string | null;
  avatarUrl: string | null;
  role: UserRole;
  emailVerified: boolean;
  loyaltyPoints: number;
  createdAt: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
}

export interface UpdateProfileInput {
  firstName?: string;
  lastName?: string;
  phone?: string;
  bio?: string;
  avatarUrl?: string;
}

export interface SellerVerificationInput {
  iban: string;
  idDocumentUrl: string;
  addressProofUrl?: string;
}

export interface UserStats {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  averageRating: number;
  totalReviews: number;
  totalSales: number;
}
