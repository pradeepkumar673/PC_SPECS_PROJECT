import { ConflictError, NotFoundError, ValidationError } from '../utils/errors.js';

function sanitizeReportDto(report) {
  const meta = report.settingsJson || {};
  return {
    id: report.id,
    gameId: report.gameId,
    cpuId: report.cpuId,
    gpuId: report.gpuId,
    ramGb: report.ramGb,
    gpuTgpW: report.gpuTgpW,
    resolution: report.resolution,
    preset: report.preset,
    upscaling: report.upscaling,
    averageFps: report.averageFps,
    low1PercentFps: report.low1PercentFps,
    proofUrl: report.proofUrl,
    moderationStatus: report.moderationStatus,
    moderationNotes: report.moderationNotes,
    reviewedAt: report.reviewedAt,
    createdAt: report.createdAt,
    deviceClass: meta.deviceClass || report.gpu?.deviceClass || null,
    frameGeneration: Boolean(meta.frameGeneration),
    gameVersion: meta.gameVersion || null,
    notes: meta.notes || '',
    duplicateFlag: Boolean(meta.duplicateFlag),
    suspiciousFlags: Array.isArray(meta.suspiciousFlags) ? meta.suspiciousFlags : [],
    abuseReportsCount: Array.isArray(meta.abuseReports) ? meta.abuseReports.length : 0,
    abuseReports: Array.isArray(meta.abuseReports) ? meta.abuseReports : [],
    user: report.user || null,
    reviewedBy: report.reviewedBy || null,
    game: report.game || null,
    cpu: report.cpu || null,
    gpu: report.gpu || null,
  };
}

export function createBenchmarksService({ benchmarksRepository }) {
  async function submitReport(userId, payload) {
    const { game, cpu, gpu, laptop } = await benchmarksRepository.findEntitiesForSubmission({
      gameId: payload.gameId,
      cpuId: payload.cpuId,
      gpuId: payload.gpuId,
      laptopConfigurationId: payload.laptopConfigurationId,
    });

    if (!game) throw new NotFoundError('Referenced game was not found.');
    if (!cpu) throw new NotFoundError('Referenced CPU was not found.');
    if (!gpu) throw new NotFoundError('Referenced GPU was not found.');
    if (payload.laptopConfigurationId && !laptop) {
      throw new NotFoundError('Referenced laptop configuration was not found.');
    }

    if (gpu.deviceClass !== payload.deviceClass) {
      throw new ValidationError(
        `GPU "${gpu.model}" belongs to deviceClass "${gpu.deviceClass}", not "${payload.deviceClass}".`
      );
    }

    const [peerReports, peerVerified] = await Promise.all([
      benchmarksRepository.findDuplicateOrPeerReports({
        gameId: payload.gameId,
        gpuId: payload.gpuId,
        resolution: payload.resolution,
        preset: payload.preset,
      }),
      benchmarksRepository.findPeerVerifiedBenchmarks({
        gameId: payload.gameId,
        gpuId: payload.gpuId,
        resolution: payload.resolution,
        preset: payload.preset,
      }),
    ]);

    const suspiciousFlags = [];
    let duplicateFlag = false;

    const matchingDuplicate = peerReports.find(
      (r) =>
        r.cpuId === payload.cpuId &&
        (r.upscaling || 'none') === payload.upscaling &&
        Math.abs(r.averageFps - payload.averageFps) <= 1.0 &&
        (r.userId === userId || r.gpuTgpW === payload.gpuTgpW)
    );
    if (matchingDuplicate) {
      duplicateFlag = true;
      suspiciousFlags.push(
        `Possible duplicate of existing report ${matchingDuplicate.id} (${matchingDuplicate.averageFps} FPS).`
      );
    }

    if (payload.averageFps > 360 || payload.averageFps < 10) {
      suspiciousFlags.push(
        `Extreme average FPS value (${payload.averageFps} FPS) requires moderator verification.`
      );
    }

    if (peerVerified.length > 0) {
      const sorted = peerVerified.map((p) => p.averageFps).sort((a, b) => a - b);
      const med = sorted[Math.floor(sorted.length / 2)];
      if (med > 0 && Math.abs(payload.averageFps - med) / med > 0.45) {
        suspiciousFlags.push(`Deviates >45% from verified peer median (${med.toFixed(1)} FPS).`);
      }
    }

    const settingsJson = {
      laptopConfigurationId: payload.laptopConfigurationId || null,
      deviceClass: payload.deviceClass,
      frameGeneration: payload.frameGeneration,
      gameVersion: payload.gameVersion,
      notes: payload.notes || '',
      isOwnTestConfirmed: payload.isOwnTestConfirmed,
      checklist: payload.checklist,
      duplicateFlag,
      suspiciousFlags,
      abuseReports: [],
    };

    const created = await benchmarksRepository.createCommunityReport({
      userId,
      gameId: payload.gameId,
      cpuId: payload.cpuId,
      gpuId: payload.gpuId,
      ramGb: payload.ramGb,
      gpuTgpW: payload.gpuTgpW ?? null,
      resolution: payload.resolution,
      preset: payload.preset,
      settingsJson,
      upscaling: payload.upscaling,
      averageFps: payload.averageFps,
      low1PercentFps: payload.low1PercentFps ?? null,
      proofUrl: payload.proofUrl ?? null,
      moderationStatus: 'pending',
    });

    return sanitizeReportDto(created);
  }

  async function listMyReports(userId) {
    const rows = await benchmarksRepository.listReportsByUser(userId);
    return rows.map(sanitizeReportDto);
  }

  async function flagReportAbuse(reporterId, reportId, { reason }) {
    const existing = await benchmarksRepository.findReportById(reportId);
    if (!existing) {
      throw new NotFoundError('Community benchmark report not found.');
    }

    const meta = { ...(existing.settingsJson || {}) };
    const abuseList = Array.isArray(meta.abuseReports) ? [...meta.abuseReports] : [];
    if (abuseList.some((a) => a.reporterId === reporterId)) {
      throw new ConflictError('You have already flagged this submission for review.');
    }

    abuseList.push({
      reporterId,
      reason,
      flaggedAt: new Date().toISOString(),
    });
    meta.abuseReports = abuseList;

    const updated = await benchmarksRepository.updateReportSettingsJson(reportId, meta);
    return sanitizeReportDto(updated);
  }

  async function getModerationQueue({ status, limit }) {
    const [reports, auditLogs] = await Promise.all([
      benchmarksRepository.listModerationQueue({ status, limit }),
      benchmarksRepository.listModerationAuditLogs(25),
    ]);

    return {
      reports: reports.map(sanitizeReportDto),
      auditLogs,
    };
  }

  async function moderateReport({ reviewerId, reportId, action, reason }) {
    const report = await benchmarksRepository.findReportById(reportId);
    if (!report) {
      throw new NotFoundError('Community benchmark report not found.');
    }

    if (report.moderationStatus !== 'pending') {
      throw new ConflictError(
        `Report "${report.id}" has already been moderated (${report.moderationStatus}).`
      );
    }

    const { updatedReport, createdBenchmark, auditLog } =
      await benchmarksRepository.moderateReportTransaction({
        report,
        action,
        reason,
        reviewerId,
      });

    return {
      report: sanitizeReportDto(updatedReport),
      createdBenchmark,
      auditLog,
    };
  }

  async function listPublicCommunityFeed() {
    const approvedBenchmarks = await benchmarksRepository.listApprovedCommunityBenchmarks(30);
    return {
      benchmarks: approvedBenchmarks,
      methodologyDisclosure:
        'Community benchmarks are individually preserved (never silently merged) and carry community_verified reliability. Real-world FPS varies significantly with ambient cooling, GPU driver version, Windows power mode, background tasks, and game patch.',
    };
  }

  return {
    submitReport,
    listMyReports,
    flagReportAbuse,
    getModerationQueue,
    moderateReport,
    listPublicCommunityFeed,
  };
}
