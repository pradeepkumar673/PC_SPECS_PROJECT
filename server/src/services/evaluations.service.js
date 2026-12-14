import {
  evaluateCompatibility,
  normalizeHardwareForEvaluation,
} from '../domain/compatibilityEngine.js';
import { evaluateFpsEstimate } from '../domain/fpsEstimationEngine.js';
import { evaluateSettingsRecommendations } from '../domain/settingsRecommendationEngine.js';
import { compareLaptopOverviews, evaluateLaptopOverview } from '../domain/laptopOverviewEngine.js';
import { analyzeBenchmarkQuality } from '../domain/benchmarkQuality.js';
import { ForbiddenError, NotFoundError, UnauthorizedError } from '../utils/errors.js';

const MATRIX_RESOLUTIONS = ['1920x1080', '2560x1440', '3840x2160'];
const MATRIX_PRESETS = ['Low', 'Medium', 'High', 'Ultra'];

function formatEvaluationDto(record) {
  const result = record.resultJson || {};
  return {
    id: record.id,
    gameId: record.gameId,
    laptopConfigurationId: record.laptopConfigurationId,
    resolution: record.resolution,
    targetFps: record.targetFps,
    method: record.method,
    confidence: record.confidence,
    createdAt: record.createdAt,
    isAuthenticatedResult: Boolean(record.userId),
    game: record.game,
    laptopConfiguration: record.laptopConfiguration,
    ...result,
  };
}

export function createEvaluationsService({ evaluationsRepository, hardwareRepository }) {
  async function resolveGameAndHardware(payload) {
    const gameRecord = await evaluationsRepository.findGameWithRequirements(payload.gameId);
    if (!gameRecord) {
      throw new NotFoundError('Game not found.');
    }

    let hardwareInput = null;
    if (payload.laptopConfigurationId) {
      const laptop = await hardwareRepository.findLaptopById(payload.laptopConfigurationId);
      if (!laptop) {
        throw new NotFoundError('Referenced laptop configuration was not found.');
      }
      hardwareInput = { laptopConfiguration: laptop };
    } else {
      const custom = payload.customSpecs;
      const [catalogCpu, catalogGpu] = await Promise.all([
        custom.cpuId ? hardwareRepository.findCpuById(custom.cpuId) : null,
        custom.gpuId ? hardwareRepository.findGpuById(custom.gpuId) : null,
      ]);

      if (custom.cpuId && !catalogCpu) {
        throw new NotFoundError('Referenced catalog CPU was not found.');
      }
      if (custom.gpuId && !catalogGpu) {
        throw new NotFoundError('Referenced catalog GPU was not found.');
      }

      hardwareInput = {
        customSpecs: custom,
        catalogCpu,
        catalogGpu,
      };
    }

    return { gameRecord, hardwareInput };
  }

  async function runCompatibilityEvaluation({ userId = null, payload }) {
    const { gameRecord, hardwareInput } = await resolveGameAndHardware(payload);

    const evaluatedAt = new Date().toISOString();
    const evaluationResult = evaluateCompatibility({
      hardwareInput,
      game: {
        id: gameRecord.id,
        title: gameRecord.title,
        slug: gameRecord.slug,
        verificationStatus: gameRecord.verificationStatus,
      },
      requirements: gameRecord.requirements || [],
      context: {
        resolution: payload.resolution,
        targetFps: payload.targetFps,
        preference: payload.preference,
      },
    });

    const created = await evaluationsRepository.createEvaluation({
      userId,
      laptopConfigurationId: payload.laptopConfigurationId || null,
      customSpecsJson: payload.customSpecs ? evaluationResult.inputSnapshot.hardware : null,
      gameId: gameRecord.id,
      resolution: payload.resolution,
      targetFps: payload.targetFps,
      method: evaluationResult.method,
      confidence: evaluationResult.confidence,
      resultJson: {
        ...evaluationResult,
        evaluatedAt,
      },
    });

    return formatEvaluationDto(created);
  }

  async function runFpsEvaluation({ userId = null, payload, calibrationModel = null }) {
    const { gameRecord, hardwareInput } = await resolveGameAndHardware(payload);
    const [benchmarks, communityReports] = await Promise.all([
      evaluationsRepository.findBenchmarksByGameId(gameRecord.id),
      evaluationsRepository.findCommunityReportsByGameId(gameRecord.id),
    ]);

    const combinedPool = [
      ...benchmarks,
      ...communityReports.map((r) => ({ ...r, observedAt: r.createdAt })),
    ];
    const evaluatedAt = new Date().toISOString();

    const primary = evaluateFpsEstimate({
      hardwareInput,
      game: { id: gameRecord.id },
      benchmarks: combinedPool,
      calibrationModel,
      context: {
        resolution: payload.resolution,
        preset: payload.preset,
        upscaling: payload.upscaling,
        frameGeneration: payload.frameGeneration,
        gameVersion: payload.gameVersion || null,
      },
    });

    const byResolution = MATRIX_RESOLUTIONS.map((res) => {
      const point = evaluateFpsEstimate({
        hardwareInput,
        game: { id: gameRecord.id },
        benchmarks: combinedPool,
        calibrationModel,
        context: {
          resolution: res,
          preset: payload.preset,
          upscaling: payload.upscaling,
          frameGeneration: payload.frameGeneration,
          gameVersion: payload.gameVersion || null,
        },
      });
      return {
        label: res,
        resolution: res,
        preset: payload.preset,
        method: point.method,
        isMeasured: point.isMeasured,
        confidence: point.confidence,
        averageFps: point.averageFps,
        fpsRange: point.fpsRange,
        low1PercentFps: point.low1PercentFps,
        sampleCount: point.sampleCount,
        matchExplanation: point.matchExplanation,
      };
    });

    const byPreset = MATRIX_PRESETS.map((presetLabel) => {
      const point = evaluateFpsEstimate({
        hardwareInput,
        game: { id: gameRecord.id },
        benchmarks: combinedPool,
        calibrationModel,
        context: {
          resolution: payload.resolution,
          preset: presetLabel,
          upscaling: payload.upscaling,
          frameGeneration: payload.frameGeneration,
          gameVersion: payload.gameVersion || null,
        },
      });
      return {
        label: presetLabel,
        resolution: payload.resolution,
        preset: presetLabel,
        method: point.method,
        isMeasured: point.isMeasured,
        confidence: point.confidence,
        averageFps: point.averageFps,
        fpsRange: point.fpsRange,
        low1PercentFps: point.low1PercentFps,
        sampleCount: point.sampleCount,
        matchExplanation: point.matchExplanation,
      };
    });

    const normalizedHw = normalizeHardwareForEvaluation(hardwareInput);
    const resultJson = {
      evaluationType: 'fps_estimation_v1',
      ...primary,
      matrix: {
        byResolution,
        byPreset,
      },
      evaluatedAt,
    };

    const created = await evaluationsRepository.createEvaluation({
      userId,
      laptopConfigurationId: payload.laptopConfigurationId || null,
      customSpecsJson: payload.customSpecs ? normalizedHw : null,
      gameId: gameRecord.id,
      resolution: payload.resolution,
      targetFps: payload.targetFps,
      method: primary.method,
      confidence: primary.confidence,
      resultJson,
    });

    return formatEvaluationDto(created);
  }

  async function getGameBenchmarksSummary(gameId) {
    const gameRecord = await evaluationsRepository.findGameWithRequirements(gameId);
    if (!gameRecord) {
      throw new NotFoundError(`Game "${gameId}" was not found.`);
    }

    const [benchmarks, communityReports] = await Promise.all([
      evaluationsRepository.findBenchmarksByGameId(gameId),
      evaluationsRepository.findCommunityReportsByGameId(gameId),
    ]);

    const quality = analyzeBenchmarkQuality([
      ...benchmarks,
      ...communityReports.map((r) => ({ ...r, observedAt: r.createdAt })),
    ]);

    // Never leak unapproved community reports into public benchmark lists
    const publicBenchmarks = quality.acceptedRecords
      .filter((r) => !r.moderationStatus)
      .map((b) => ({
        id: b.id,
        resolution: b.resolution,
        preset: b.preset,
        upscaling: b.upscaling,
        frameGeneration: b.frameGeneration,
        averageFps: b.averageFps,
        low1PercentFps: b.low1PercentFps,
        sampleCount: b.sampleCount,
        gameVersion: b.gameVersion,
        observedAt: b.observedAt,
        verificationStatus: b.verificationStatus,
        gpu: b.gpu
          ? {
              id: b.gpu.id,
              vendor: b.gpu.vendor,
              model: b.gpu.model,
              deviceClass: b.gpu.deviceClass,
              vramGb: b.gpu.vramGb,
            }
          : null,
        cpu: b.cpu ? { id: b.cpu.id, vendor: b.cpu.vendor, model: b.cpu.model } : null,
        laptopConfiguration: b.laptopConfiguration || null,
        source: b.source || null,
      }));

    return {
      game: {
        id: gameRecord.id,
        title: gameRecord.title,
        slug: gameRecord.slug,
      },
      benchmarks: publicBenchmarks,
      qualityAudit: {
        totalInspected: quality.totalRecords,
        acceptedCount: quality.acceptedForEstimationCount,
        flaggedCount: quality.flaggedCount,
        flagsByType: quality.flagsByType,
      },
      notice:
        publicBenchmarks.length === 0
          ? 'Zero verified or sample benchmark runs recorded for this title. FPS values are never invented.'
          : 'Benchmarks preserve exact GPU device class, laptop TGP, resolution, preset, upscaling, and source provenance.',
    };
  }

  async function getEvaluationById({ id, currentUserId = null }) {
    const record = await evaluationsRepository.findEvaluationById(id);
    if (!record) {
      throw new NotFoundError('Compatibility evaluation not found.');
    }

    if (record.userId && record.userId !== currentUserId) {
      if (!currentUserId) {
        throw new UnauthorizedError('Authentication is required to view this evaluation.');
      }
      throw new ForbiddenError('You do not have permission to view this evaluation.');
    }

    return formatEvaluationDto(record);
  }

  async function runSettingsEvaluation({ userId = null, payload }) {
    const { gameRecord, hardwareInput } = await resolveGameAndHardware(payload);
    const [benchmarks, communityReports, settingProfiles, rules] = await Promise.all([
      evaluationsRepository.findBenchmarksByGameId(gameRecord.id),
      evaluationsRepository.findCommunityReportsByGameId(gameRecord.id),
      evaluationsRepository.findSettingProfilesByGameId(gameRecord.id),
      evaluationsRepository.findSettingRulesByGameId(gameRecord.id),
    ]);

    const combinedPool = [
      ...benchmarks,
      ...communityReports.map((r) => ({ ...r, observedAt: r.createdAt })),
    ];

    const fpsEstimate = evaluateFpsEstimate({
      hardwareInput,
      game: { id: gameRecord.id },
      benchmarks: combinedPool,
      context: {
        resolution: payload.resolution,
        preset: payload.preset,
      },
    });

    const settingsResult = evaluateSettingsRecommendations({
      hardwareInput,
      game: gameRecord,
      settingProfiles,
      rules,
      benchmarks,
      fpsEstimate,
      context: {
        resolution: payload.resolution,
        targetFps: payload.targetFps,
        preference: payload.preference,
        overrides: payload.overrides || {},
      },
    });

    const evaluatedAt = new Date().toISOString();
    const normalizedHw = normalizeHardwareForEvaluation(hardwareInput);
    const resultJson = {
      evaluationType: 'settings_recommendation_v1',
      preference: payload.preference,
      ...settingsResult,
      evaluatedAt,
    };

    const created = await evaluationsRepository.createEvaluation({
      userId,
      laptopConfigurationId: payload.laptopConfigurationId || null,
      customSpecsJson: payload.customSpecs ? normalizedHw : null,
      gameId: gameRecord.id,
      resolution: payload.resolution,
      targetFps: payload.targetFps,
      method: fpsEstimate.method,
      confidence: fpsEstimate.confidence,
      resultJson,
    });

    return formatEvaluationDto(created);
  }

  async function getGameSettingsCatalog(gameId) {
    const gameRecord = await evaluationsRepository.findGameWithRequirements(gameId);
    if (!gameRecord) {
      throw new NotFoundError(`Game "${gameId}" was not found.`);
    }
    const settingProfiles = await evaluationsRepository.findSettingProfilesByGameId(gameId);

    return {
      game: {
        id: gameRecord.id,
        title: gameRecord.title,
        slug: gameRecord.slug,
      },
      settingProfiles,
      notice:
        settingProfiles.length === 0
          ? 'No curated per-game graphics settings profile exists yet for this title.'
          : 'Game-specific settings profile with performance/visual impacts and hardware capability dependencies.',
    };
  }

  async function getLaptopOverview({ configurationId, query = {} }) {
    const laptopConfiguration = await hardwareRepository.findLaptopById(configurationId);
    if (!laptopConfiguration) {
      throw new NotFoundError('Laptop configuration not found.');
    }

    const [allGames, rawBenchmarks] = await Promise.all([
      evaluationsRepository.findAllGamesWithRequirements(),
      evaluationsRepository.findAllApprovedOrPublicBenchmarks(),
    ]);

    const quality = analyzeBenchmarkQuality(rawBenchmarks);
    const genreSet = new Set();
    for (const g of allGames) {
      for (const genre of g.genres || []) {
        if (genre) genreSet.add(genre);
      }
    }

    return evaluateLaptopOverview({
      laptopConfiguration,
      allGames,
      availableGenres: [...genreSet].sort(),
      benchmarks: quality.acceptedRecords,
      context: {
        genre: query.genre || '',
        resolution: query.resolution || laptopConfiguration.displayResolution,
        targetFps: query.targetFps || 60,
        preset: query.preset || 'High',
        policy: query.policy || 'strict_target',
      },
    });
  }

  async function compareLaptops({ ids, query = {} }) {
    const overviews = await Promise.all(
      ids.map((configurationId) => getLaptopOverview({ configurationId, query }))
    );
    return compareLaptopOverviews(overviews);
  }

  return {
    runCompatibilityEvaluation,
    runFpsEvaluation,
    runSettingsEvaluation,
    getGameBenchmarksSummary,
    getGameSettingsCatalog,
    getLaptopOverview,
    compareLaptops,
    getEvaluationById,
  };
}
