import { Router } from 'express';

export function createCoverageRouter(coverageController) {
  const router = Router();
  router.get('/', coverageController.getCoverage);
  return router;
}
