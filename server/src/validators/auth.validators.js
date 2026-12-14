import { z } from 'zod';

export const registerBodySchema = z.object({
  displayName: z.string().trim().min(2).max(60),
  email: z.string().trim().email().max(255).toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .max(128, 'Password cannot exceed 128 characters'),
});

export const loginBodySchema = z.object({
  email: z.string().trim().email().max(255).toLowerCase(),
  password: z.string().min(1).max(128),
});
