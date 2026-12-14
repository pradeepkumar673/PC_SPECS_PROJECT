import { z } from 'zod';
import { customSpecsSchema } from './profiles.validators.js';

const hardwareChoiceBase = {
  gameId: z.string().trim().min(1).max(64),
  laptopConfigurationId: z.string().trim().min(1).max(64).optional().nullable(),
  customSpecs: customSpecsSchema.optional().nullable(),
  resolution: z
    .string()
    .trim()
    .regex(/^\d{3,4}x\d{3,4}$/, 'Resolution must be WxH format (e.g. 1920x1080)')
    .default('1920x1080'),
  targetFps: z.coerce.number().int().min(24).max(240).default(60),
};

function enforceHardwareXor(data) {
  const hasLaptop = Boolean(data.laptopConfigurationId);
  const hasCustom = Boolean(data.customSpecs);
  return hasLaptop !== hasCustom;
}

const HARDWARE_XOR_ERROR = {
  message: 'Provide either laptopConfigurationId or customSpecs (not both or neither).',
  path: ['laptopConfigurationId'],
};

export const evaluateCompatibilityBodySchema = z
  .object({
    ...hardwareChoiceBase,
    preference: z.enum(['performance', 'balanced', 'quality']).default('balanced'),
  })
  .strict()
  .refine(enforceHardwareXor, HARDWARE_XOR_ERROR);

export const evaluateFpsBodySchema = z
  .object({
    ...hardwareChoiceBase,
    preset: z.enum(['Low', 'Medium', 'High', 'Ultra']).default('High'),
    upscaling: z
      .enum([
        'none',
        'dlss_quality',
        'dlss_balanced',
        'fsr_quality',
        'fsr_balanced',
        'xess_quality',
      ])
      .default('none'),
    frameGeneration: z.boolean().default(false),
    gameVersion: z.string().trim().min(1).max(40).optional().nullable(),
  })
  .strict()
  .refine(enforceHardwareXor, HARDWARE_XOR_ERROR);

export const evaluateSettingsBodySchema = z
  .object({
    ...hardwareChoiceBase,
    preference: z.enum(['performance', 'balanced', 'quality']).default('balanced'),
    preset: z.enum(['Low', 'Medium', 'High', 'Ultra']).default('High'),
    overrides: z
      .record(
        z.string().trim().min(1).max(80),
        z.union([z.string().trim().max(80), z.boolean(), z.number()])
      )
      .refine((obj) => Object.keys(obj).length <= 32, 'Maximum 32 setting overrides allowed')
      .optional()
      .default({}),
  })
  .strict()
  .refine(enforceHardwareXor, HARDWARE_XOR_ERROR);

export const evaluationParamsSchema = z.object({
  id: z.string().trim().min(1).max(64),
});

export const laptopOverviewParamsSchema = z.object({
  configurationId: z.string().trim().min(1).max(64),
});

const overviewPolicyQueryFields = {
  genre: z.string().trim().max(50).optional().default(''),
  catalog: z.string().trim().max(50).optional().default('default'),
  resolution: z
    .string()
    .trim()
    .regex(/^\d{3,4}x\d{3,4}$/, 'Resolution must be WxH format (e.g. 1920x1080)')
    .optional(),
  targetFps: z.coerce.number().int().min(24).max(240).default(60),
  preset: z.enum(['Low', 'Medium', 'High', 'Ultra']).default('High'),
  policy: z.enum(['strict_target', 'include_compromises']).default('strict_target'),
};

export const laptopOverviewQuerySchema = z.object(overviewPolicyQueryFields);

export const compareLaptopsQuerySchema = z.object({
  ids: z
    .string()
    .trim()
    .min(1)
    .transform((raw) =>
      raw
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean)
    )
    .refine((arr) => arr.length >= 2 && arr.length <= 4, {
      message: 'Provide between 2 and 4 comma-separated laptop configuration IDs.',
    }),
  ...overviewPolicyQueryFields,
});
