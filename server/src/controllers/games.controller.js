export function createGamesController(gamesService) {
  async function listGames(req, res, next) {
    try {
      const result = await gamesService.listGames(req.validated.query);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  async function getGameBySlug(req, res, next) {
    try {
      const game = await gamesService.getGameBySlug(req.validated.params.slug);
      res.status(200).json({ data: game });
    } catch (err) {
      next(err);
    }
  }

  async function getGameRequirements(req, res, next) {
    try {
      const result = await gamesService.getGameRequirements(req.validated.params.id);
      res.status(200).json({ data: result });
    } catch (err) {
      next(err);
    }
  }

  return {
    listGames,
    getGameBySlug,
    getGameRequirements,
  };
}
