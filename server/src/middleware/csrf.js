import crypto from 'node:crypto';
import { getAllowedOrigins, getCookieConfig } from '../config/env.js';
import { ForbiddenError } from '../utils/errors.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function safeCompare(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length || bufA.length === 0) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Enforces double-submit CSRF token and Origin allowlist checks on cookie-authenticated
 * state-changing requests.
 */
export function createCsrfMiddleware({ envSource = process.env } = {}) {
  const cookieConfig = getCookieConfig(envSource);
  const allowedOrigins = getAllowedOrigins(envSource);

  return function requireCsrf(req, _res, next) {
    if (!STATE_CHANGING_METHODS.has(req.method.toUpperCase())) {
      return next();
    }

    const originHeader = req.get('origin');
    if (originHeader && !allowedOrigins.includes(originHeader)) {
      return next(new ForbiddenError('Request origin is not allowed.'));
    }

    const hasAuthCookie = Boolean(req.cookies?.[cookieConfig.authCookieName]);
    if (!originHeader && hasAuthCookie) {
      const refererHeader = req.get('referer');
      if (refererHeader) {
        try {
          const refererOrigin = new URL(refererHeader).origin;
          if (!allowedOrigins.includes(refererOrigin)) {
            return next(new ForbiddenError('Request referer origin is not allowed.'));
          }
        } catch {
          return next(new ForbiddenError('Request referer header is malformed.'));
        }
      }
    }

    if (!hasAuthCookie) {
      return next();
    }

    const csrfCookie = req.cookies?.[cookieConfig.csrfCookieName];
    const csrfHeader = req.get('x-csrf-token');

    if (!safeCompare(csrfCookie, csrfHeader)) {
      return next(new ForbiddenError('Missing or invalid CSRF token.'));
    }

    return next();
  };
}
