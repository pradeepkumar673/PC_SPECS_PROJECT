import { Router } from 'express';
import { validateRequest } from '../middleware/validate.js';
import {
  createProfileBodySchema,
  profileIdParamsSchema,
  updateProfileBodySchema,
} from '../validators/profiles.validators.js';

export function createProfilesRouter({ profilesController, requireAuth }) {
  const router = Router();

  router.use(requireAuth);

  router.get('/hardware', profilesController.listMine);
  router.post(
    '/hardware',
    validateRequest({ body: createProfileBodySchema }),
    profilesController.create
  );
  router.patch(
    '/hardware/:id',
    validateRequest({ params: profileIdParamsSchema, body: updateProfileBodySchema }),
    profilesController.update
  );
  router.delete(
    '/hardware/:id',
    validateRequest({ params: profileIdParamsSchema }),
    profilesController.remove
  );

  return router;
}
