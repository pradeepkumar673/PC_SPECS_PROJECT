export function createCoverageController(coverageService) {
  async function getCoverage(_req, res, next) {
    try {
      const coverage = await coverageService.getCoverage();
      res.status(200).json({ data: coverage });
    } catch (err) {
      next(err);
    }
  }

  return { getCoverage };
}
