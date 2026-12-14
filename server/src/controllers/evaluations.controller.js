export function createEvaluationsController(evaluationsService) {
  async function evaluateCompatibilityHandler(req, res, next) {
    try {
      const result = await evaluationsService.runCompatibilityEvaluation({
        userId: req.user?.id || null,
        payload: req.validated.body,
      });
      res.status(201).json({ data: result });
    } catch (err) {
      next(err);
    }
  }

  async function evaluateFpsHandler(req, res, next) {
    try {
      const result = await evaluationsService.runFpsEvaluation({
        userId: req.user?.id || null,
        payload: req.validated.body,
      });
      res.status(201).json({ data: result });
    } catch (err) {
      next(err);
    }
  }

  async function evaluateSettingsHandler(req, res, next) {
    try {
      const result = await evaluationsService.runSettingsEvaluation({
        userId: req.user?.id || null,
        payload: req.validated.body,
      });
      res.status(201).json({ data: result });
    } catch (err) {
      next(err);
    }
  }

  async function getGameBenchmarksHandler(req, res, next) {
    try {
      const result = await evaluationsService.getGameBenchmarksSummary(req.validated.params.id);
      res.status(200).json({ data: result });
    } catch (err) {
      next(err);
    }
  }

  async function getGameSettingsHandler(req, res, next) {
    try {
      const result = await evaluationsService.getGameSettingsCatalog(req.validated.params.id);
      res.status(200).json({ data: result });
    } catch (err) {
      next(err);
    }
  }

  async function getByIdHandler(req, res, next) {
    try {
      const result = await evaluationsService.getEvaluationById({
        id: req.validated.params.id,
        currentUserId: req.user?.id || null,
      });
      res.status(200).json({ data: result });
    } catch (err) {
      next(err);
    }
  }

  return {
    evaluateCompatibility: evaluateCompatibilityHandler,
    evaluateFps: evaluateFpsHandler,
    evaluateSettings: evaluateSettingsHandler,
    getGameBenchmarks: getGameBenchmarksHandler,
    getGameSettings: getGameSettingsHandler,
    getById: getByIdHandler,
  };
}
