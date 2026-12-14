import { Router } from 'express';
import { validateRequest } from '../middleware/validate.js';
import { loginBodySchema, registerBodySchema } from '../validators/auth.validators.js';

export function createAuthRouter({ authController, requireAuth, authLimiter }) {
  const router = Router();

  router.post(
    '/register',
    authLimiter,
    validateRequest({ body: registerBodySchema }),
    authController.register
  );
  router.post(
    '/login',
    authLimiter,
    validateRequest({ body: loginBodySchema }),
    authController.login
  );
  router.post('/logout', authController.logout);
  router.get('/me', requireAuth, authController.me);

  return router;
}
