import { z } from 'zod';

export const searchLaptopsQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(''),
  manufacturer: z.string().trim().max(60).optional().default(''),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  sort: z.enum(['model_asc', 'ram_desc', 'tgp_desc']).default('model_asc'),
});

export const laptopIdParamsSchema = z.object({
  id: z.string().trim().min(1).max(64),
});

export const searchCpusQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(''),
  vendor: z.string().trim().max(40).optional().default(''),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const searchGpusQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(''),
  deviceClass: z.enum(['laptop', 'desktop', 'integrated', '']).optional().default(''),
  vendor: z.string().trim().max(40).optional().default(''),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
