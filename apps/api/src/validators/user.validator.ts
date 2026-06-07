import { z } from 'zod';

export const updateProfileSchema = z.object({
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional(),
  phone: z.string().regex(/^[\+\d\s\-\(\)]{8,20}$/, 'Invalid phone number').optional(),
  bio: z.string().max(500).optional(),
  avatarUrl: z.string().url().optional(),
});

export const addressSchema = z.object({
  label: z.string().min(1).max(50),
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  line1: z.string().min(1).max(255),
  line2: z.string().max(255).optional(),
  city: z.string().min(1).max(100),
  state: z.string().max(100).optional(),
  postalCode: z.string().regex(/^\d{5}$/, 'Invalid postal code'),
  country: z.string().min(2).max(2).default('FR'),
  phone: z.string().regex(/^[\+\d\s\-\(\)]{8,20}$/, 'Invalid phone number'),
  isDefault: z.boolean().optional(),
});

export const addressUpdateSchema = addressSchema.partial();

export const sellerVerificationSchema = z.object({
  iban: z.string().regex(/^[A-Z]{2}\d{2}[A-Z0-9]{1,30}$/, 'Invalid IBAN'),
  idDocumentUrl: z.string().url('Invalid document URL'),
  addressProofUrl: z.string().url().optional(),
});
