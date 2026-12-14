const CANONICAL_RES_REGEX = /^\d{3,4}x\d{3,4}$/;
const CANONICAL_PRESETS = new Set(['low', 'medium', 'high', 'ultra', 'custom']);

function median(sortedNums) {
  if (sortedNums.length === 0) return null;
  const mid = Math.floor(sortedNums.length / 2);
  return sortedNums.length % 2 !== 0
    ? sortedNums[mid]
    : (sortedNums[mid - 1] + sortedNums[mid]) / 2;
}

/**
 * Inspects benchmark and community-report rows for data-quality anomalies without mutating
 * or deleting raw database records. Preserves moderationStatus and verificationStatus.
 */
export function analyzeBenchmarkQuality(
  records = [],
  {
    referenceDate = new Date(),
    staleDaysThreshold = 365,
    latestKnownGameVersion = null,
    outlierDeviationRatio = 0.45,
  } = {}
) {
  const refMs = new Date(referenceDate).getTime();
  const staleMs = staleDaysThreshold * 24 * 60 * 60 * 1000;

  const flagsByType = {
    impossible_value: 0,
    inconsistent_units: 0,
    duplicate_run: 0,
    outlier: 0,
    suspicious_user_report: 0,
    stale_game_version: 0,
    stale_observation: 0,
  };

  const seenRunKeys = new Map();
  const groupFpsMap = new Map();

  for (const row of records) {
    const fps = Number(row.averageFps);
    const isRejected = row.verificationStatus === 'rejected' || row.moderationStatus === 'rejected';
    const isPendingCommunity = row.moderationStatus === 'pending';

    if (
      !isRejected &&
      !isPendingCommunity &&
      Number.isFinite(fps) &&
      fps > 0 &&
      fps <= 1000 &&
      row.verificationStatus === 'verified'
    ) {
      const groupKey = [
        row.gameId || row.gameSlug || '',
        row.gpuId || row.gpuNormalizedKey || '',
        row.gpuDeviceClass || row.gpu?.deviceClass || '',
        String(row.resolution || '').trim(),
        String(row.preset || '')
          .trim()
          .toLowerCase(),
      ].join('|');
      if (!groupFpsMap.has(groupKey)) groupFpsMap.set(groupKey, []);
      groupFpsMap.get(groupKey).push(fps);
    }
  }

  const flaggedRecords = [];
  const acceptedRecords = [];

  for (const row of records) {
    const issues = [];
    const avg = Number(row.averageFps);
    const low1 =
      row.low1PercentFps === null || row.low1PercentFps === undefined
        ? null
        : Number(row.low1PercentFps);
    const sampleCount = row.sampleCount ?? 1;
    const tgp = row.gpuTgpW ?? row.laptopConfiguration?.gpuTgpW ?? null;

    // 1. Impossible values
    if (!Number.isFinite(avg) || avg <= 0 || avg > 1000) {
      issues.push({
        type: 'impossible_value',
        message: `Impossible averageFps (${row.averageFps}); must be in (0, 1000].`,
      });
    }
    if (
      low1 !== null &&
      (!Number.isFinite(low1) || low1 <= 0 || (Number.isFinite(avg) && low1 > avg))
    ) {
      issues.push({
        type: 'impossible_value',
        message: `Impossible low1PercentFps (${row.low1PercentFps}) relative to averageFps (${row.averageFps}).`,
      });
    }
    if (!Number.isInteger(sampleCount) || sampleCount < 1 || sampleCount > 10000) {
      issues.push({
        type: 'impossible_value',
        message: `Invalid sampleCount (${sampleCount}).`,
      });
    }

    // 2. Inconsistent units or malformed formatting
    const rawRes = typeof row.resolution === 'string' ? row.resolution : '';
    if (!CANONICAL_RES_REGEX.test(rawRes.trim()) || rawRes !== rawRes.trim()) {
      issues.push({
        type: 'inconsistent_units',
        message: `Non-canonical resolution formatting ("${row.resolution}").`,
      });
    }
    const rawPreset = typeof row.preset === 'string' ? row.preset.trim().toLowerCase() : '';
    if (!CANONICAL_PRESETS.has(rawPreset)) {
      issues.push({
        type: 'inconsistent_units',
        message: `Unrecognized quality preset label ("${row.preset}").`,
      });
    }
    if (
      tgp !== null &&
      tgp !== undefined &&
      (!Number.isFinite(Number(tgp)) || Number(tgp) < 5 || Number(tgp) > 600)
    ) {
      issues.push({
        type: 'inconsistent_units',
        message: `Out-of-range GPU TGP (${tgp} W).`,
      });
    }

    // 3. Duplicate runs
    const runKey = [
      row.gameId || row.gameSlug || '',
      row.gpuId || row.gpuNormalizedKey || '',
      row.gpuDeviceClass || row.gpu?.deviceClass || '',
      row.cpuId || row.cpuNormalizedKey || '',
      row.laptopConfigurationId || row.exactModelCode || '',
      rawRes.trim(),
      rawPreset,
      String(row.upscaling || 'none')
        .trim()
        .toLowerCase(),
      Boolean(row.frameGeneration),
      Number.isFinite(avg) ? avg.toFixed(1) : 'NaN',
      row.observedAt ? new Date(row.observedAt).toISOString().slice(0, 10) : '',
    ].join('|');

    if (seenRunKeys.has(runKey)) {
      issues.push({
        type: 'duplicate_run',
        message: `Duplicate benchmark observation matching record ${seenRunKeys.get(runKey)}.`,
      });
    } else {
      seenRunKeys.set(runKey, row.id || String(flaggedRecords.length + acceptedRecords.length));
    }

    // 4. Stale version or old observation date
    const obsDate = row.observedAt ? new Date(row.observedAt) : null;
    if (obsDate && Number.isFinite(obsDate.getTime())) {
      const ageMs = refMs - obsDate.getTime();
      if (ageMs < -24 * 60 * 60 * 1000) {
        issues.push({
          type: 'impossible_value',
          message: `Observation timestamp (${obsDate.toISOString()}) is in the future.`,
        });
      } else if (ageMs > staleMs) {
        issues.push({
          type: 'stale_observation',
          message: `Observation is older than ${staleDaysThreshold} days.`,
        });
      }
    }
    if (
      latestKnownGameVersion &&
      row.gameVersion &&
      String(row.gameVersion).trim() !== String(latestKnownGameVersion).trim()
    ) {
      issues.push({
        type: 'stale_game_version',
        message: `Observed on game version "${row.gameVersion}", whereas latest verified build is "${latestKnownGameVersion}".`,
      });
    }

    // 5. Outliers & suspicious community user reports
    const groupKey = [
      row.gameId || row.gameSlug || '',
      row.gpuId || row.gpuNormalizedKey || '',
      row.gpuDeviceClass || row.gpu?.deviceClass || '',
      rawRes.trim(),
      rawPreset,
    ].join('|');
    const peers = groupFpsMap.get(groupKey) || [];
    const peerMedian = peers.length >= 2 ? median([...peers].sort((a, b) => a - b)) : null;

    if (peerMedian && Number.isFinite(avg) && avg > 0) {
      const ratioDiff = Math.abs(avg - peerMedian) / peerMedian;
      if (ratioDiff > outlierDeviationRatio) {
        issues.push({
          type: row.moderationStatus ? 'suspicious_user_report' : 'outlier',
          message: `Reported ${avg.toFixed(1)} FPS deviates by ${Math.round(ratioDiff * 100)}% from verified peer median (${peerMedian.toFixed(1)} FPS).`,
        });
      }
    }

    if (row.moderationStatus && row.moderationStatus !== 'approved') {
      issues.push({
        type: 'suspicious_user_report',
        message: `Community report has moderationStatus="${row.moderationStatus}" and is excluded from public calculations.`,
      });
    }

    for (const issue of issues) {
      if (flagsByType[issue.type] !== undefined) {
        flagsByType[issue.type] += 1;
      }
    }

    const hardRejectIssue = issues.some((i) =>
      [
        'impossible_value',
        'duplicate_run',
        'suspicious_user_report',
        'outlier',
        'inconsistent_units',
      ].includes(i.type)
    );
    const rejectedStatus =
      row.verificationStatus === 'rejected' ||
      row.moderationStatus === 'rejected' ||
      row.moderationStatus === 'pending';

    if (issues.length > 0) {
      flaggedRecords.push({
        id: row.id || null,
        verificationStatus: row.verificationStatus || null,
        moderationStatus: row.moderationStatus || null,
        excludedFromPublicEstimation: hardRejectIssue || rejectedStatus,
        issues,
      });
    }

    if (!hardRejectIssue && !rejectedStatus) {
      acceptedRecords.push(row);
    }
  }

  return {
    totalRecords: records.length,
    acceptedForEstimationCount: acceptedRecords.length,
    flaggedCount: flaggedRecords.length,
    flagsByType,
    flaggedRecords,
    acceptedRecords,
  };
}
