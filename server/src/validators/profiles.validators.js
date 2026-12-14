import { z } from 'zod';

export const customSpecsSchema = z.object({
  deviceClass: z.enum(['laptop', 'desktop', 'integrated']).optional(),
  cpuId: z.string().trim().min(1).max(64).nullable().optional(),
  gpuId: z.string().trim().min(1).max(64).nullable().optional(),
  cpuLabel: z.string().trim().min(1).max(120).optional(),
  gpuLabel: z.string().trim().min(1).max(120).optional(),
  ramGb: z.number().int().min(1).max(512),
  vramGb: z.number().min(0).max(128).nullable().optional(),
  storageGb: z.number().int().min(1).max(32768).nullable().optional(),
  gpuTgpW: z.number().int().min(5).max(600).nullable().optional(),
  displayResolution: z
    .string()
    .trim()
    .regex(/^\d{3,4}x\d{3,4}$/, 'Use WxH format (e.g. 1920x1080)')
    .optional(),
});

export const profileIdParamsSchema = z.object({
  id: z.string().trim().min(1).max(64),
});

export const createProfileBodySchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    laptopConfigurationId: z.string().trim().min(1).max(64).nullable().optional(),
    customSpecsJson: customSpecsSchema.nullable().optional(),
  })
  .refine((val) => Boolean(val.laptopConfigurationId || val.customSpecsJson), {
    message: 'Provide either laptopConfigurationId or customSpecsJson.',
  });

export const updateProfileBodySchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    laptopConfigurationId: z.string().trim().min(1).max(64).nullable().optional(),
    customSpecsJson: customSpecsSchema.nullable().optional(),
  })
  .refine(
    (val) =>
      val.name !== undefined ||
      val.laptopConfigurationId !== undefined ||
      val.customSpecsJson !== undefined,
    { message: 'Provide at least one field to update.' }
  );
