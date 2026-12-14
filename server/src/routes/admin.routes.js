import { Router } from 'express';
import { validateRequest } from '../middleware/validate.js';
import {
  adminQueueQuerySchema,
  moderateReportBodySchema,
  reportIdParamsSchema,
} from '../validators/benchmarks.validators.js';

export function createAdminRouter({ benchmarksController, requireAuth, requireRole }) {
  const router = Router();

  router.use(requireAuth, requireRole('admin', 'moderator'));

  router.get(
    '/benchmarks/reports',
    validateRequest({ query: adminQueueQuerySchema }),
    benchmarksController.getModerationQueue
  );

  router.post(
    '/benchmarks/reports/:id/moderate',
    validateRequest({ params: reportIdParamsSchema, body: moderateReportBodySchema }),
    benchmarksController.moderateReport
  );

  return router;
}
