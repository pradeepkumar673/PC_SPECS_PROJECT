import { z } from 'zod';
import { normalizeModelKey, normalizeSlug } from './providerBase.js';

const nullableString = z.preprocess((val) => {
  if (val === undefined || val === null) return null;
  const str = String(val).trim();
  return str === '' || str.toLowerCase() === 'unknown' ? null : str;
}, z.string().nullable());

const nullablePositiveInt = z.preprocess((val) => {
  if (val === undefined || val === null) return null;
  if (typeof val === 'string' && (val.trim() === '' || val.trim().toLowerCase() === 'unknown')) {
    return null;
  }
  const num = Number(val);
  return num;
}, z.number().int().positive().nullable());

const requiredPositiveInt = z.coerce.number().int().positive();

const nullablePositiveFloat = z.preprocess((val) => {
  if (val === undefined || val === null) return null;
  if (typeof val === 'string' && (val.trim() === '' || val.trim().toLowerCase() === 'unknown')) {
    return null;
  }
  return Number(val);
}, z.number().positive().nullable());

const booleanValue = z.preprocess((val) => {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') {
    const normalized = val.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1' || normalized === 'yes') return true;
    if (normalized === 'false' || normalized === '0' || normalized === 'no' || normalized === '') {
      return false;
    }
  }
  return val;
}, z.boolean());

const verificationStatusSchema = z
  .enum(['sample', 'unverified', 'pending', 'verified', 'rejected'])
  .default('unverified');

const provenanceFields = {
  sourceName: z.string().trim().min(2, 'sourceName is required for attribution'),
  sourceUrl: z.string().trim().url('sourceUrl must be a valid URL'),
  licenseNotes: z.string().trim().min(5, 'licenseNotes are required for redistribution audit'),
  retrievedAt: z.coerce.date(),
};

export const cpuImportSchema = z
  .object({
    vendor: z.string().trim().min(1),
    model: z.string().trim().min(1),
    normalizedModelKey: nullableString.optional(),
    cores: requiredPositiveInt,
    threads: requiredPositiveInt,
    baseClockMhz: nullablePositiveInt.optional().default(null),
    boostClockMhz: nullablePositiveInt.optional().default(null),
    benchmarkScore: nullablePositiveInt.optional().default(null),
    benchmarkSource: nullableString.optional().default(null),
    verificationStatus: verificationStatusSchema,
    ...provenanceFields,
  })
  .superRefine((val, ctx) => {
    if (val.threads < val.cores) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['threads'],
        message: 'threads must be >= cores',
      });
    }
    if (val.baseClockMhz && val.boostClockMhz && val.boostClockMhz < val.baseClockMhz) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['boostClockMhz'],
        message: 'boostClockMhz must be >= baseClockMhz',
      });
    }
  })
  .transform((val) => ({
    ...val,
    normalizedModelKey: val.normalizedModelKey || normalizeModelKey(`${val.vendor} ${val.model}`),
  }));

export const gpuImportSchema = z
  .object({
    vendor: z.string().trim().min(1),
    model: z.string().trim().min(1),
    deviceClass: z.enum(['laptop', 'desktop', 'integrated']),
    normalizedModelKey: nullableString.optional(),
    vramGb: z.coerce.number().min(0),
    architecture: nullableString.optional().default(null),
    tgpMinW: nullablePositiveInt.optional().default(null),
    tgpMaxW: nullablePositiveInt.optional().default(null),
    benchmarkScore: nullablePositiveInt.optional().default(null),
    benchmarkSource: nullableString.optional().default(null),
    verificationStatus: verificationStatusSchema,
    ...provenanceFields,
  })
  .superRefine((val, ctx) => {
    if (val.tgpMinW && val.tgpMaxW && val.tgpMaxW < val.tgpMinW) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['tgpMaxW'],
        message: 'tgpMaxW must be >= tgpMinW',
      });
    }
  })
  .transform((val) => ({
    ...val,
    normalizedModelKey: val.normalizedModelKey || normalizeModelKey(`${val.vendor} ${val.model}`),
  }));

export const laptopImportSchema = z
  .object({
    manufacturer: z.string().trim().min(1),
    series: z.string().trim().min(1),
    modelFamily: z.string().trim().min(1),
    exactModelCode: z.string().trim().min(2),
    cpuNormalizedKey: z.string().trim().min(2),
    gpuNormalizedKey: z.string().trim().min(2),
    gpuDeviceClass: z.enum(['laptop', 'integrated']).default('laptop'),
    ramGb: requiredPositiveInt,
    ramType: nullableString.optional().default(null),
    storageGb: requiredPositiveInt,
    displayResolution: z
      .string()
      .trim()
      .regex(/^\d{3,4}x\d{3,4}$/, 'Use WxH format (e.g. 1920x1080)'),
    refreshRateHz: nullablePositiveInt.optional().default(null),
    gpuTgpW: nullablePositiveInt.optional().default(null),
    region: nullableString.optional().default(null),
    verificationStatus: verificationStatusSchema,
    ...provenanceFields,
  })
  .transform((val) => ({
    ...val,
    manufacturerNormalized: normalizeModelKey(val.manufacturer),
    familyNormalizedKey: normalizeModelKey(`${val.manufacturer} ${val.series} ${val.modelFamily}`),
    cpuNormalizedKey: normalizeModelKey(val.cpuNormalizedKey),
    gpuNormalizedKey: normalizeModelKey(val.gpuNormalizedKey),
  }));

export const benchmarkImportSchema = z
  .object({
    gameSlug: z.string().trim().min(1),
    gpuNormalizedKey: z.string().trim().min(2),
    gpuDeviceClass: z.enum(['laptop', 'desktop', 'integrated']),
    cpuNormalizedKey: nullableString.optional().default(null),
    exactModelCode: nullableString.optional().default(null),
    gameVersion: nullableString.optional().default(null),
    resolution: z
      .string()
      .trim()
      .regex(/^\d{3,4}x\d{3,4}$/, 'Use WxH format (e.g. 1920x1080)'),
    preset: z.string().trim().min(1),
    upscaling: z.string().trim().min(1).default('none'),
    frameGeneration: booleanValue.default(false),
    averageFps: z.coerce.number().positive(),
    low1PercentFps: nullablePositiveFloat.optional().default(null),
    sampleCount: z.coerce.number().int().min(1).default(1),
    observedAt: z.coerce.date(),
    verificationStatus: verificationStatusSchema,
    ...provenanceFields,
  })
  .superRefine((val, ctx) => {
    if (val.low1PercentFps !== null && val.low1PercentFps > val.averageFps) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['low1PercentFps'],
        message: 'low1PercentFps cannot exceed averageFps',
      });
    }
  })
  .transform((val) => ({
    ...val,
    gameSlug: normalizeSlug(val.gameSlug),
    gpuNormalizedKey: normalizeModelKey(val.gpuNormalizedKey),
    cpuNormalizedKey: val.cpuNormalizedKey ? normalizeModelKey(val.cpuNormalizedKey) : null,
  }));

export const MANUAL_IMPORT_SCHEMAS = {
  cpus: cpuImportSchema,
  gpus: gpuImportSchema,
  laptops: laptopImportSchema,
  benchmarks: benchmarkImportSchema,
};
