import { Router } from 'express';
import { validateRequest } from '../middleware/validate.js';
import {
  gameIdParamsSchema,
  gameSlugParamsSchema,
  listGamesQuerySchema,
} from '../validators/games.validators.js';

export function createGamesRouter(gamesController, { evaluationsController } = {}) {
  const router = Router();

  router.get('/', validateRequest({ query: listGamesQuerySchema }), gamesController.listGames);
  router.get(
    '/:id/requirements',
    validateRequest({ params: gameIdParamsSchema }),
    gamesController.getGameRequirements
  );
  if (evaluationsController?.getGameBenchmarks) {
    router.get(
      '/:id/benchmarks',
      validateRequest({ params: gameIdParamsSchema }),
      evaluationsController.getGameBenchmarks
    );
  }
  if (evaluationsController?.getGameSettings) {
    router.get(
      '/:id/settings',
      validateRequest({ params: gameIdParamsSchema }),
      evaluationsController.getGameSettings
    );
  }
  router.get(
    '/:slug',
    validateRequest({ params: gameSlugParamsSchema }),
    gamesController.getGameBySlug
  );

  return router;
}
