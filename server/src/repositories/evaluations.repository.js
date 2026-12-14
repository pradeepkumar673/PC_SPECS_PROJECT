export function createEvaluationsRepository(prisma) {
  async function findGameWithRequirements(gameId) {
    return prisma.game.findUnique({
      where: { id: gameId },
      select: {
        id: true,
        title: true,
        slug: true,
        verificationStatus: true,
        requirements: {
          orderBy: { requirementType: 'asc' },
          select: {
            id: true,
            requirementType: true,
            cpuText: true,
            gpuText: true,
            ramGb: true,
            storageGb: true,
            notes: true,
            retrievedAt: true,
            source: {
              select: {
                id: true,
                name: true,
                url: true,
                licenseNotes: true,
                retrievedAt: true,
              },
            },
          },
        },
      },
    });
  }

  const evaluationSelectShape = {
    id: true,
    userId: true,
    laptopConfigurationId: true,
    customSpecsJson: true,
    gameId: true,
    resolution: true,
    targetFps: true,
    resultJson: true,
    method: true,
    confidence: true,
    createdAt: true,
    game: {
      select: {
        id: true,
        title: true,
        slug: true,
        verificationStatus: true,
      },
    },
    laptopConfiguration: {
      select: {
        id: true,
        exactModelCode: true,
        ramGb: true,
        storageGb: true,
        displayResolution: true,
        refreshRateHz: true,
        gpuTgpW: true,
        verificationStatus: true,
        family: {
          select: {
            series: true,
            modelFamily: true,
            manufacturer: { select: { name: true } },
          },
        },
        cpu: { select: { vendor: true, model: true, cores: true, threads: true } },
        gpu: {
          select: { vendor: true, model: true, deviceClass: true, vramGb: true },
        },
      },
    },
  };

  async function createEvaluation(data) {
    return prisma.compatibilityEvaluation.create({
      data,
      select: evaluationSelectShape,
    });
  }

  async function findEvaluationById(id) {
    return prisma.compatibilityEvaluation.findUnique({
      where: { id },
      select: evaluationSelectShape,
    });
  }

  return {
    findGameWithRequirements,
    createEvaluation,
    findEvaluationById,
  };
}
