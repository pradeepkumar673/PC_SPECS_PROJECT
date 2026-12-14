import { Router } from 'express';
import { validateRequest } from '../middleware/validate.js';
import {
  evaluateCompatibilityBodySchema,
  evaluationParamsSchema,
} from '../validators/evaluations.validators.js';

export function createEvaluationsRouter({ evaluationsController, optionalAuth }) {
  const router = Router();

  router.post(
    '/compatibility',
    optionalAuth,
    validateRequest({ body: evaluateCompatibilityBodySchema }),
    evaluationsController.evaluateCompatibility
  );

  router.get(
    '/:id',
    optionalAuth,
    validateRequest({ params: evaluationParamsSchema }),
    evaluationsController.getById
  );

  return router;
}
