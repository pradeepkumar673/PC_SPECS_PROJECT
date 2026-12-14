import { evaluateCompatibility } from '../domain/compatibilityEngine.js';
import { ForbiddenError, NotFoundError, UnauthorizedError } from '../utils/errors.js';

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
  async function runCompatibilityEvaluation({ userId = null, payload }) {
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

  return {
    runCompatibilityEvaluation,
    getEvaluationById,
  };
}
