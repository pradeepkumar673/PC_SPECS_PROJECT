import { Router } from 'express';
import { validateRequest } from '../middleware/validate.js';
import {
  gameIdParamsSchema,
  gameSlugParamsSchema,
  listGamesQuerySchema,
} from '../validators/games.validators.js';

export function createGamesRouter(gamesController) {
  const router = Router();

  router.get('/', validateRequest({ query: listGamesQuerySchema }), gamesController.listGames);
  router.get(
    '/:id/requirements',
    validateRequest({ params: gameIdParamsSchema }),
    gamesController.getGameRequirements
  );
  router.get(
    '/:slug',
    validateRequest({ params: gameSlugParamsSchema }),
    gamesController.getGameBySlug
  );

  return router;
}
