import { z } from 'zod';
import { customSpecsSchema } from './profiles.validators.js';

export const evaluateCompatibilityBodySchema = z
  .object({
    gameId: z.string().trim().min(1).max(64),
    laptopConfigurationId: z.string().trim().min(1).max(64).optional().nullable(),
    customSpecs: customSpecsSchema.optional().nullable(),
    resolution: z
      .string()
      .trim()
      .regex(/^\d{3,4}x\d{3,4}$/, 'Resolution must be WxH format (e.g. 1920x1080)')
      .default('1920x1080'),
    targetFps: z.coerce.number().int().min(24).max(240).default(60),
    preference: z.enum(['performance', 'balanced', 'quality']).default('balanced'),
  })
  .strict()
  .refine(
    (data) => {
      const hasLaptop = Boolean(data.laptopConfigurationId);
      const hasCustom = Boolean(data.customSpecs);
      return hasLaptop !== hasCustom;
    },
    {
      message: 'Provide either laptopConfigurationId or customSpecs (not both or neither).',
      path: ['laptopConfigurationId'],
    }
  );

export const evaluationParamsSchema = z.object({
  id: z.string().trim().min(1).max(64),
});
