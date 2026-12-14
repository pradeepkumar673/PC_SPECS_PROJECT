import { z } from 'zod';

const optionalProofUrlSchema = z.preprocess(
  (val) => {
    if (val === undefined || val === null) return null;
    const str = String(val).trim();
    return str === '' ? null : str;
  },
  z
    .string()
    .max(500, 'Proof URL must be under 500 characters')
    .url('Proof URL must be a valid URL')
    .refine(
      (val) => /^https?:\/\//i.test(val),
      'Proof URL must use http:// or https:// protocol only.'
    )
    .nullable()
);

const nullablePositiveInt = z.preprocess((val) => {
  if (val === undefined || val === null || val === '') return null;
  return Number(val);
}, z.number().int().min(5).max(600).nullable());

const nullablePositiveFloat = z.preprocess((val) => {
  if (val === undefined || val === null || val === '') return null;
  return Number(val);
}, z.number().positive().max(1000).nullable());

export const submitBenchmarkReportBodySchema = z
  .object({
    gameId: z.string().trim().min(1).max(64),
    cpuId: z.string().trim().min(1).max(64),
    gpuId: z.string().trim().min(1).max(64),
    laptopConfigurationId: z.string().trim().min(1).max(64).nullable().optional().default(null),
    deviceClass: z.enum(['laptop', 'desktop', 'integrated']),
    ramGb: z.coerce.number().int().min(1).max(512),
    gpuTgpW: nullablePositiveInt.optional().default(null),
    resolution: z
      .string()
      .trim()
      .regex(/^\d{3,4}x\d{3,4}$/, 'Resolution must use WxH format (e.g. 1920x1080)'),
    preset: z.enum(['Low', 'Medium', 'High', 'Ultra', 'Custom']),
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
    gameVersion: z.string().trim().min(1, 'Game version or build is required').max(60),
    averageFps: z.coerce
      .number()
      .positive('Average FPS must be > 0')
      .max(1000, 'Average FPS cannot exceed 1000'),
    low1PercentFps: nullablePositiveFloat.optional().default(null),
    proofUrl: optionalProofUrlSchema.optional().default(null),
    notes: z.string().trim().max(500).optional().default(''),
    isOwnTestConfirmed: z.literal(true, {
      errorMap: () => ({ message: 'You must confirm this benchmark is your own direct test.' }),
    }),
    checklist: z.object({
      overlayVerified: z.literal(true, {
        errorMap: () => ({
          message: 'Confirm frame-rate overlay/logging methodology was verified.',
        }),
      }),
      powerModeDisclosed: z.literal(true, {
        errorMap: () => ({ message: 'Confirm power profile & cooling state were noted.' }),
      }),
      noSyntheticScaling: z.literal(true, {
        errorMap: () => ({ message: 'Confirm measurement is real observed gameplay FPS.' }),
      }),
    }),
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.low1PercentFps !== null && val.low1PercentFps > val.averageFps) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['low1PercentFps'],
        message: '1% low FPS cannot exceed average FPS.',
      });
    }
  });

export const reportIdParamsSchema = z.object({
  id: z.string().trim().min(1).max(64),
});

export const abuseReportBodySchema = z
  .object({
    reason: z.string().trim().min(5, 'Provide a brief reason (>= 5 characters)').max(300),
  })
  .strict();

export const adminQueueQuerySchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected', 'all']).default('pending'),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const moderateReportBodySchema = z
  .object({
    action: z.enum(['approve', 'reject']),
    reason: z.string().trim().min(3, 'Moderation reason is required').max(400),
  })
  .strict();
