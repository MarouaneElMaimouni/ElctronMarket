export interface ApiError {
  status: number;
  message: string;
  errors?: Record<string, string[]>;
}

export interface AuthPayload {
  userId: string;
  role: string;
  email: string;
}

export interface JwtPayload extends AuthPayload {
  iat: number;
  exp: number;
}

export interface RequestWithUser extends Express.Request {
  user?: AuthPayload;
}

export interface RateLimitConfig {
  windowMs: number;
  max: number;
  message?: string;
}

export interface FileUploadResult {
  url: string;
  thumbnail?: string;
  key: string;
  size: number;
  mimetype: string;
}
