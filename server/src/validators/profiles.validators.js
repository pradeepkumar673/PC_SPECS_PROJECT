import { z } from 'zod';

const customSpecsSchema = z.object({
  cpuId: z.string().trim().min(1).max(64).optional(),
  gpuId: z.string().trim().min(1).max(64).optional(),
  cpuLabel: z.string().trim().min(1).max(120).optional(),
  gpuLabel: z.string().trim().min(1).max(120).optional(),
  ramGb: z.number().int().min(1).max(512),
  storageGb: z.number().int().min(1).max(32768).optional(),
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
