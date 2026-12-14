import { rateLimit } from 'express-rate-limit';

export function createAuthRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 10,
  enabled = true,
  message = 'Too many authentication attempts. Please try again later.',
} = {}) {
  if (!enabled) {
    return (_req, _res, next) => next();
  }

  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message,
          details: [],
        },
      });
    },
  });
}
