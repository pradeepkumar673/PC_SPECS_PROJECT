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
    getById: getByIdHandler,
  };
}
