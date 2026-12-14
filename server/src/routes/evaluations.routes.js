import { Router } from 'express';
import { validateRequest } from '../middleware/validate.js';
import {
  evaluateCompatibilityBodySchema,
  evaluateFpsBodySchema,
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

  router.post(
    '/fps',
    optionalAuth,
    validateRequest({ body: evaluateFpsBodySchema }),
    evaluationsController.evaluateFps
  );

  router.get(
    '/:id',
    optionalAuth,
    validateRequest({ params: evaluationParamsSchema }),
    evaluationsController.getById
  );

  return router;
}
