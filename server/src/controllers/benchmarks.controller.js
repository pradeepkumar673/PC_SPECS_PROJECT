export function createBenchmarksController(benchmarksService) {
  async function submitReport(req, res, next) {
    try {
      const result = await benchmarksService.submitReport(req.user.id, req.validated.body);
      res.status(201).json({ data: result });
    } catch (err) {
      next(err);
    }
  }

  async function listMyReports(req, res, next) {
    try {
      const items = await benchmarksService.listMyReports(req.user.id);
      res.status(200).json({ data: items });
    } catch (err) {
      next(err);
    }
  }

  async function flagAbuse(req, res, next) {
    try {
      const updated = await benchmarksService.flagReportAbuse(
        req.user.id,
        req.validated.params.id,
        req.validated.body
      );
      res.status(200).json({ data: updated });
    } catch (err) {
      next(err);
    }
  }

  async function listPublicCommunity(req, res, next) {
    try {
      const data = await benchmarksService.listPublicCommunityFeed();
      res.status(200).json({ data });
    } catch (err) {
      next(err);
    }
  }

  async function getModerationQueue(req, res, next) {
    try {
      const queue = await benchmarksService.getModerationQueue(req.validated.query);
      res.status(200).json({ data: queue });
    } catch (err) {
      next(err);
    }
  }

  async function moderateReport(req, res, next) {
    try {
      const outcome = await benchmarksService.moderateReport({
        reviewerId: req.user.id,
        reportId: req.validated.params.id,
        action: req.validated.body.action,
        reason: req.validated.body.reason,
      });
      res.status(200).json({ data: outcome });
    } catch (err) {
      next(err);
    }
  }

  return {
    submitReport,
    listMyReports,
    flagAbuse,
    listPublicCommunity,
    getModerationQueue,
    moderateReport,
  };
}
