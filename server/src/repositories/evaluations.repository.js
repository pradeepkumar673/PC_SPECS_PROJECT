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

  async function findBenchmarksByGameId(gameId) {
    return prisma.gameBenchmark.findMany({
      where: { gameId },
      orderBy: [{ verificationStatus: 'desc' }, { observedAt: 'desc' }],
      select: {
        id: true,
        gameId: true,
        gpuId: true,
        cpuId: true,
        laptopConfigurationId: true,
        gameVersion: true,
        resolution: true,
        preset: true,
        upscaling: true,
        frameGeneration: true,
        averageFps: true,
        low1PercentFps: true,
        sampleCount: true,
        observedAt: true,
        verificationStatus: true,
        gpu: {
          select: {
            id: true,
            vendor: true,
            model: true,
            deviceClass: true,
            vramGb: true,
            benchmarkScore: true,
            benchmarkSource: true,
          },
        },
        cpu: {
          select: {
            id: true,
            vendor: true,
            model: true,
            cores: true,
            threads: true,
          },
        },
        laptopConfiguration: {
          select: {
            id: true,
            exactModelCode: true,
            gpuTgpW: true,
            ramGb: true,
          },
        },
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
    });
  }

  async function findCommunityReportsByGameId(gameId) {
    if (!prisma.communityBenchmarkReport?.findMany) {
      return [];
    }
    return prisma.communityBenchmarkReport.findMany({
      where: { gameId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        gameId: true,
        cpuId: true,
        gpuId: true,
        ramGb: true,
        gpuTgpW: true,
        resolution: true,
        preset: true,
        upscaling: true,
        averageFps: true,
        low1PercentFps: true,
        moderationStatus: true,
        createdAt: true,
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

  async function findSettingProfilesByGameId(gameId) {
    return prisma.gameSettingProfile.findMany({
      where: { gameId },
      orderBy: { settingKey: 'asc' },
      select: {
        id: true,
        gameId: true,
        gameVersion: true,
        settingKey: true,
        displayName: true,
        settingType: true,
        allowedValuesJson: true,
        performanceImpact: true,
        visualImpact: true,
        ruleVersion: true,
      },
    });
  }

  async function findSettingRulesByGameId(gameId) {
    return prisma.settingRecommendationRule.findMany({
      where: { gameId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        gameId: true,
        conditionsJson: true,
        recommendedValue: true,
        rationale: true,
        evidenceBenchmarkIds: true,
        ruleVersion: true,
      },
    });
  }

  async function findAllGamesWithRequirements() {
    return prisma.game.findMany({
      take: 200,
      orderBy: { title: 'asc' },
      select: {
        id: true,
        title: true,
        slug: true,
        genres: true,
        verificationStatus: true,
        source: {
          select: {
            id: true,
            name: true,
            url: true,
            retrievedAt: true,
          },
        },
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

  async function findAllApprovedOrPublicBenchmarks() {
    return prisma.gameBenchmark.findMany({
      where: { verificationStatus: { not: 'rejected' } },
      orderBy: { observedAt: 'desc' },
      select: {
        id: true,
        gameId: true,
        gpuId: true,
        cpuId: true,
        laptopConfigurationId: true,
        gameVersion: true,
        resolution: true,
        preset: true,
        upscaling: true,
        frameGeneration: true,
        averageFps: true,
        low1PercentFps: true,
        sampleCount: true,
        observedAt: true,
        verificationStatus: true,
        gpu: {
          select: {
            id: true,
            vendor: true,
            model: true,
            deviceClass: true,
            vramGb: true,
            benchmarkScore: true,
            benchmarkSource: true,
          },
        },
        cpu: {
          select: {
            id: true,
            vendor: true,
            model: true,
            cores: true,
            threads: true,
          },
        },
        laptopConfiguration: {
          select: {
            id: true,
            exactModelCode: true,
            gpuTgpW: true,
            ramGb: true,
          },
        },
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
    });
  }

  return {
    findGameWithRequirements,
    findAllGamesWithRequirements,
    findAllApprovedOrPublicBenchmarks,
    findBenchmarksByGameId,
    findCommunityReportsByGameId,
    findSettingProfilesByGameId,
    findSettingRulesByGameId,
    createEvaluation,
    findEvaluationById,
  };
}
