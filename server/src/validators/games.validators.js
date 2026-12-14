import { z } from 'zod';

export const listGamesQuerySchema = z.object({
  search: z.string().trim().max(100).optional().default(''),
  genre: z.string().trim().max(50).optional().default(''),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  sort: z.enum(['title_asc', 'title_desc', 'release_desc', 'updated_desc']).default('title_asc'),
});

export const gameSlugParamsSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9-]+$/i, 'Invalid game slug format'),
});

export const gameIdParamsSchema = z.object({
  id: z.string().trim().min(1).max(64),
});
