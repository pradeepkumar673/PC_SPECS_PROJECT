import { Router } from 'express';
import { validateRequest } from '../middleware/validate.js';
import {
  abuseReportBodySchema,
  reportIdParamsSchema,
  submitBenchmarkReportBodySchema,
} from '../validators/benchmarks.validators.js';

export function createBenchmarksRouter({ benchmarksController, requireAuth, submissionLimiter }) {
  const router = Router();

  router.get('/community', benchmarksController.listPublicCommunity);

  router.post(
    '/reports',
    requireAuth,
    submissionLimiter,
    validateRequest({ body: submitBenchmarkReportBodySchema }),
    benchmarksController.submitReport
  );

  router.get('/reports/mine', requireAuth, benchmarksController.listMyReports);

  router.post(
    '/reports/:id/flag',
    requireAuth,
    validateRequest({ params: reportIdParamsSchema, body: abuseReportBodySchema }),
    benchmarksController.flagAbuse
  );

  return router;
}
