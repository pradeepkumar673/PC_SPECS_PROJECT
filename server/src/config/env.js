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
  COOKIE_SECURE: z.enum(['auto', 'true', 'false']).default('auto'),
  COOKIE_SAME_SITE: z.enum(['auto', 'lax', 'strict', 'none']).default('auto'),
});

function isConfiguredValue(rawValue) {
  if (typeof rawValue !== 'string') return false;
  const trimmed = rawValue.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  return !PLACEHOLDER_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

export function parseAllowedOrigins(rawOrigin) {
  return String(rawOrigin || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => Boolean(origin) && origin !== '*');
}

/**
 * Inspects runtime environment variables without ever exposing secret values.
 */
export function checkEnv(envSource = process.env) {
  const parsedRuntime = runtimeSchema.safeParse({
    NODE_ENV: envSource.NODE_ENV || undefined,
    PORT: envSource.PORT || undefined,
    CLIENT_ORIGIN: envSource.CLIENT_ORIGIN || undefined,
    COOKIE_SECURE: envSource.COOKIE_SECURE || undefined,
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

  const runtime = parsedRuntime.success
    ? {
        nodeEnv: parsedRuntime.data.NODE_ENV,
        port: parsedRuntime.data.PORT,
        clientOrigin: parsedRuntime.data.CLIENT_ORIGIN,
      }
    : {
        nodeEnv: 'development',
        port: 5000,
        clientOrigin: 'http://localhost:5173',
      };

  return {
    ready: missing.length === 0 && parsedRuntime.success,
    missing,
    configured,
    runtimeValid: parsedRuntime.success,
    runtime,
  };
}

export function getAllowedOrigins(envSource = process.env) {
  const { runtime } = checkEnv(envSource);
  return parseAllowedOrigins(runtime.clientOrigin);
}

export function getCookieConfig(envSource = process.env) {
  const { runtime } = checkEnv(envSource);
  const parsedMode = runtimeSchema.shape.COOKIE_SECURE.safeParse(
    envSource.COOKIE_SECURE || undefined
  );
  const parsedSameSite = runtimeSchema.shape.COOKIE_SAME_SITE.safeParse(
    envSource.COOKIE_SAME_SITE || undefined
  );
  const cookieSecureMode = parsedMode.success ? parsedMode.data : 'auto';
  const sameSiteMode = parsedSameSite.success ? parsedSameSite.data : 'auto';

  let secure =
    cookieSecureMode === 'true'
      ? true
      : cookieSecureMode === 'false'
        ? false
        : runtime.nodeEnv === 'production';

  const hasNonLocalHttpsOrigin = parseAllowedOrigins(runtime.clientOrigin).some(
    (origin) => origin.startsWith('https://') && !origin.includes('localhost')
  );

  const sameSite =
    sameSiteMode === 'auto' ? (secure && hasNonLocalHttpsOrigin ? 'none' : 'lax') : sameSiteMode;

  if (sameSite === 'none') {
    secure = true;
  }

  return {
    authCookieName: 'gip_token',
    csrfCookieName: 'gip_csrf',
    secure,
    sameSite,
    path: '/',
    maxAgeMs: 7 * 24 * 60 * 60 * 1000,
  };
}

export function getJwtSecret(envSource = process.env) {
  const secret = envSource.JWT_SECRET;
  if (!isConfiguredValue(secret) || String(secret).trim().length < 16) {
    return null;
  }
  return String(secret).trim();
}

export function logStartupEnvStatus(envCheck, logger = console) {
  if (envCheck.missing.length > 0) {
    logger.warn(
      `[startup] Missing or placeholder environment variables: ${envCheck.missing.join(', ')}. ` +
        'Copy server/.env.example to server/.env and set local values before database/auth usage.'
    );
  } else {
    logger.info('[startup] All expected environment variables are configured.');
  }
}
