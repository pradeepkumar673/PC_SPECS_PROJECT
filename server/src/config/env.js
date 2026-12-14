import { z } from 'zod';

export const EXPECTED_ENV_VARS = [
  'NODE_ENV',
  'PORT',
  'CLIENT_ORIGIN',
  'DATABASE_URL',
  'JWT_SECRET',
];

const PLACEHOLDER_PREFIXES = ['replace-with', 'changeme', 'example'];

const runtimeSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  CLIENT_ORIGIN: z.string().trim().min(1).default('http://localhost:5173'),
});

function isConfiguredValue(rawValue) {
  if (typeof rawValue !== 'string') return false;
  const trimmed = rawValue.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  return !PLACEHOLDER_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

/**
 * Inspects runtime environment variables without ever exposing secret values.
 */
export function checkEnv(envSource = process.env) {
  const parsedRuntime = runtimeSchema.safeParse({
    NODE_ENV: envSource.NODE_ENV || undefined,
    PORT: envSource.PORT || undefined,
    CLIENT_ORIGIN: envSource.CLIENT_ORIGIN || undefined,
  });

  const missing = [];
  const configured = [];

  for (const key of EXPECTED_ENV_VARS) {
    if (isConfiguredValue(envSource[key])) {
      configured.push(key);
    } else {
      missing.push(key);
    }
  }

  return {
    ready: missing.length === 0 && parsedRuntime.success,
    missing,
    configured,
    runtimeValid: parsedRuntime.success,
    runtime: parsedRuntime.success
      ? {
          nodeEnv: parsedRuntime.data.NODE_ENV,
          port: parsedRuntime.data.PORT,
          clientOrigin: parsedRuntime.data.CLIENT_ORIGIN,
        }
      : {
          nodeEnv: 'development',
          port: 5000,
          clientOrigin: 'http://localhost:5173',
        },
  };
}

export function logStartupEnvStatus(envCheck, logger = console) {
  if (envCheck.missing.length > 0) {
    logger.warn(
      `[startup] Missing or placeholder environment variables: ${envCheck.missing.join(', ')}. ` +
        'Copy server/.env.example to server/.env and set local values before Step 02+ database/auth usage.'
    );
  } else {
    logger.info('[startup] All expected environment variables are configured.');
  }
}
