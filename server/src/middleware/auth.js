import jwt from 'jsonwebtoken';
import { getCookieConfig, getJwtSecret } from '../config/env.js';
import { ForbiddenError, UnauthorizedError } from '../utils/errors.js';

export function createAuthMiddleware({ prisma, envSource = process.env }) {
  const cookieConfig = getCookieConfig(envSource);

  async function requireAuth(req, _res, next) {
    try {
      const token = req.cookies?.[cookieConfig.authCookieName];
      if (!token) {
        throw new UnauthorizedError('Authentication cookie is missing.');
      }

      const secret = getJwtSecret(envSource);
      if (!secret) {
        throw new UnauthorizedError('Authentication is unavailable.');
      }

      let payload;
      try {
        payload = jwt.verify(token, secret);
      } catch {
        throw new UnauthorizedError('Invalid or expired session.');
      }

      if (!payload?.sub) {
        throw new UnauthorizedError('Invalid session payload.');
      }

      const user = await prisma.user.findUnique({
        where: { id: payload.sub },
        select: {
          id: true,
          displayName: true,
          email: true,
          role: true,
          createdAt: true,
        },
      });

      if (!user) {
        throw new UnauthorizedError('User session no longer exists.');
      }

      req.user = user;
      return next();
    } catch (err) {
      return next(err);
    }
  }

  function requireRole(...allowedRoles) {
    return (req, _res, next) => {
      if (!req.user) {
        return next(new UnauthorizedError());
      }
      if (!allowedRoles.includes(req.user.role)) {
        return next(new ForbiddenError('Insufficient permissions for this action.'));
      }
      return next();
    };
  }

  async function optionalAuth(req, _res, next) {
    try {
      const token = req.cookies?.[cookieConfig.authCookieName];
      const secret = getJwtSecret(envSource);
      if (!token || !secret) {
        return next();
      }
      const payload = jwt.verify(token, secret);
      if (!payload?.sub) {
        return next();
      }
      const user = await prisma.user.findUnique({
        where: { id: payload.sub },
        select: {
          id: true,
          displayName: true,
          email: true,
          role: true,
          createdAt: true,
        },
      });
      if (user) {
        req.user = user;
      }
      return next();
    } catch {
      return next();
    }
  }

  return { requireAuth, optionalAuth, requireRole };
}
