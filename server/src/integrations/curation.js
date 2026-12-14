import { z } from 'zod';

const verificationStatusSchema = z.enum([
  'sample',
  'unverified',
  'pending',
  'verified',
  'rejected',
]);

const CURATION_ALLOWED_FIELDS = {
  CPU: z
    .object({
      cores: z.number().int().positive().optional(),
      threads: z.number().int().positive().optional(),
      baseClockMhz: z.number().int().positive().nullable().optional(),
      boostClockMhz: z.number().int().positive().nullable().optional(),
      benchmarkScore: z.number().int().positive().nullable().optional(),
      benchmarkSource: z.string().trim().min(1).nullable().optional(),
      verificationStatus: verificationStatusSchema.optional(),
    })
    .strict(),
  GPU: z
    .object({
      vramGb: z.number().min(0).optional(),
      architecture: z.string().trim().min(1).nullable().optional(),
      tgpMinW: z.number().int().positive().nullable().optional(),
      tgpMaxW: z.number().int().positive().nullable().optional(),
      benchmarkScore: z.number().int().positive().nullable().optional(),
      benchmarkSource: z.string().trim().min(1).nullable().optional(),
      verificationStatus: verificationStatusSchema.optional(),
    })
    .strict(),
  LaptopConfiguration: z
    .object({
      ramGb: z.number().int().positive().optional(),
      ramType: z.string().trim().min(1).nullable().optional(),
      storageGb: z.number().int().positive().optional(),
      displayResolution: z
        .string()
        .trim()
        .regex(/^\d{3,4}x\d{3,4}$/)
        .optional(),
      refreshRateHz: z.number().int().positive().nullable().optional(),
      gpuTgpW: z.number().int().positive().nullable().optional(),
      region: z.string().trim().min(1).nullable().optional(),
      verificationStatus: verificationStatusSchema.optional(),
    })
    .strict(),
  Game: z
    .object({
      developer: z.string().trim().min(1).nullable().optional(),
      publisher: z.string().trim().min(1).nullable().optional(),
      genres: z.array(z.string().trim().min(1)).optional(),
      verificationStatus: verificationStatusSchema.optional(),
    })
    .strict(),
  GameBenchmark: z
    .object({
      gameVersion: z.string().trim().min(1).nullable().optional(),
      averageFps: z.number().positive().optional(),
      low1PercentFps: z.number().positive().nullable().optional(),
      sampleCount: z.number().int().min(1).optional(),
      verificationStatus: verificationStatusSchema.optional(),
    })
    .strict(),
};

const MODEL_MAP = {
  CPU: 'cPU',
  GPU: 'gPU',
  LaptopConfiguration: 'laptopConfiguration',
  Game: 'game',
  GameBenchmark: 'gameBenchmark',
};

/**
 * Admin-only / local-curation path for correcting uncertain records or explicitly
 * clearing guessed fields to null while updating verificationStatus.
 */
export async function curateRecord({
  prisma,
  actor,
  entityType,
  entityId,
  updates = {},
  verificationStatus,
} = {}) {
  if (!actor || (actor.role !== 'admin' && actor.role !== 'moderator')) {
    const error = new Error('Curation requires admin or moderator privileges.');
    error.code = 'FORBIDDEN';
    error.status = 403;
    throw error;
  }

  const validator = CURATION_ALLOWED_FIELDS[entityType];
  if (!validator) {
    throw new Error(`Unsupported entityType "${entityType}" for curation.`);
  }

  const payload = { ...updates };
  if (verificationStatus !== undefined) {
    payload.verificationStatus = verificationStatus;
  }

  const validated = validator.parse(payload);
  const delegateName = MODEL_MAP[entityType];

  return prisma[delegateName].update({
    where: { id: entityId },
    data: validated,
  });
}
