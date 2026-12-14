import { Router } from 'express';
import { validateRequest } from '../middleware/validate.js';
import {
  compareLaptopsQuerySchema,
  evaluateCompatibilityBodySchema,
  evaluateFpsBodySchema,
  evaluateSettingsBodySchema,
  evaluationParamsSchema,
  laptopOverviewParamsSchema,
  laptopOverviewQuerySchema,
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

  router.post(
    '/settings',
    optionalAuth,
    validateRequest({ body: evaluateSettingsBodySchema }),
    evaluationsController.evaluateSettings
  );

  router.get(
    '/laptop/:configurationId/overview',
    validateRequest({
      params: laptopOverviewParamsSchema,
      query: laptopOverviewQuerySchema,
    }),
    evaluationsController.getLaptopOverview
  );

  router.get(
    '/laptops/compare',
    validateRequest({ query: compareLaptopsQuerySchema }),
    evaluationsController.compareLaptops
  );

  router.get(
    '/:id',
    optionalAuth,
    validateRequest({ params: evaluationParamsSchema }),
    evaluationsController.getById
  );

  return router;
}
