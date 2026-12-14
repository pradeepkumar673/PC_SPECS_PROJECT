import crypto from 'node:crypto';

function sha256Json(payload) {
  return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
}

export function createBenchmarksRepository(prisma) {
  const reportSelectShape = {
    id: true,
    userId: true,
    gameId: true,
    cpuId: true,
    gpuId: true,
    ramGb: true,
    gpuTgpW: true,
    resolution: true,
    preset: true,
    settingsJson: true,
    upscaling: true,
    averageFps: true,
    low1PercentFps: true,
    proofUrl: true,
    moderationStatus: true,
    moderationNotes: true,
    reviewedById: true,
    reviewedAt: true,
    createdAt: true,
    user: {
      select: {
        id: true,
        displayName: true,
      },
    },
    reviewedBy: {
      select: {
        id: true,
        displayName: true,
        role: true,
      },
    },
    game: {
      select: {
        id: true,
        title: true,
        slug: true,
      },
    },
    cpu: {
      select: {
        id: true,
        vendor: true,
        model: true,
      },
    },
    gpu: {
      select: {
        id: true,
        vendor: true,
        model: true,
        deviceClass: true,
        vramGb: true,
      },
    },
  };

  async function findEntitiesForSubmission({ gameId, cpuId, gpuId, laptopConfigurationId }) {
    const [game, cpu, gpu, laptop] = await Promise.all([
      prisma.game.findUnique({ where: { id: gameId }, select: { id: true, title: true } }),
      prisma.cPU.findUnique({
        where: { id: cpuId },
        select: { id: true, vendor: true, model: true },
      }),
      prisma.gPU.findUnique({
        where: { id: gpuId },
        select: { id: true, vendor: true, model: true, deviceClass: true, vramGb: true },
      }),
      laptopConfigurationId
        ? prisma.laptopConfiguration.findUnique({
            where: { id: laptopConfigurationId },
            select: { id: true, exactModelCode: true, gpuId: true },
          })
        : null,
    ]);
    return { game, cpu, gpu, laptop };
  }

  async function findDuplicateOrPeerReports({ gameId, gpuId, resolution, preset }) {
    return prisma.communityBenchmarkReport.findMany({
      where: {
        gameId,
        gpuId,
        resolution,
        preset,
      },
      orderBy: { createdAt: 'desc' },
      take: 25,
      select: {
        id: true,
        userId: true,
        cpuId: true,
        gpuTgpW: true,
        upscaling: true,
        averageFps: true,
        moderationStatus: true,
        createdAt: true,
      },
    });
  }

  async function findPeerVerifiedBenchmarks({ gameId, gpuId, resolution, preset }) {
    return prisma.gameBenchmark.findMany({
      where: {
        gameId,
        gpuId,
        resolution,
        preset,
        verificationStatus: 'verified',
      },
      select: {
        id: true,
        averageFps: true,
        low1PercentFps: true,
        verificationStatus: true,
      },
    });
  }

  async function createCommunityReport(data) {
    return prisma.communityBenchmarkReport.create({
      data,
      select: reportSelectShape,
    });
  }

  async function listReportsByUser(userId) {
    return prisma.communityBenchmarkReport.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: reportSelectShape,
    });
  }

  async function findReportById(id) {
    return prisma.communityBenchmarkReport.findUnique({
      where: { id },
      select: reportSelectShape,
    });
  }

  async function updateReportSettingsJson(id, settingsJson) {
    return prisma.communityBenchmarkReport.update({
      where: { id },
      data: { settingsJson },
      select: reportSelectShape,
    });
  }

  async function listModerationQueue({ status, limit }) {
    const where = status === 'all' ? {} : { moderationStatus: status };
    return prisma.communityBenchmarkReport.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: reportSelectShape,
    });
  }

  async function listApprovedCommunityBenchmarks(limit = 30) {
    const source = await prisma.dataSource.findUnique({
      where: { name: 'COMMUNITY_SUBMISSIONS' },
      select: { id: true },
    });
    if (!source) return [];

    return prisma.gameBenchmark.findMany({
      where: { sourceId: source.id, verificationStatus: 'verified' },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: {
        id: true,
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
        game: { select: { id: true, title: true, slug: true } },
        cpu: { select: { id: true, vendor: true, model: true } },
        gpu: { select: { id: true, vendor: true, model: true, deviceClass: true, vramGb: true } },
        laptopConfiguration: { select: { id: true, exactModelCode: true, gpuTgpW: true } },
        source: { select: { name: true, url: true } },
      },
    });
  }

  async function listModerationAuditLogs(limit = 25) {
    const source = await prisma.dataSource.findUnique({
      where: { name: 'COMMUNITY_SUBMISSIONS' },
      select: { id: true },
    });
    if (!source) return [];

    return prisma.importAuditLog.findMany({
      where: { dataSourceId: source.id },
      orderBy: { startedAt: 'desc' },
      take: limit,
      select: {
        id: true,
        jobType: true,
        status: true,
        recordsFetched: true,
        recordsInserted: true,
        recordsUpdated: true,
        errorSummary: true,
        startedAt: true,
        finishedAt: true,
      },
    });
  }

  /**
   * Executes moderation approval or rejection atomically inside a Prisma transaction:
   * updates CommunityBenchmarkReport, inserts individual GameBenchmark sample if approved
   * (never merging conflicting samples), writes SourceRecord & ImportAuditLog.
   */
  async function moderateReportTransaction({ report, action, reason, reviewerId }) {
    const now = new Date();
    return prisma.$transaction(async (tx) => {
      const communitySource = await tx.dataSource.upsert({
        where: { name: 'COMMUNITY_SUBMISSIONS' },
        update: {},
        create: {
          name: 'COMMUNITY_SUBMISSIONS',
          url: 'https://example.invalid/community-submissions',
          licenseNotes:
            'Moderated community benchmark submissions. Individual samples preserved cleanly; tier=community_verified.',
          retrievedAt: now,
        },
      });

      const moderationStatus = action === 'approve' ? 'approved' : 'rejected';

      const updatedReport = await tx.communityBenchmarkReport.update({
        where: { id: report.id },
        data: {
          moderationStatus,
          moderationNotes: reason,
          reviewedById: reviewerId,
          reviewedAt: now,
        },
        select: reportSelectShape,
      });

      let createdBenchmark = null;

      if (action === 'approve') {
        const meta = report.settingsJson || {};
        createdBenchmark = await tx.gameBenchmark.create({
          data: {
            gameId: report.gameId,
            gpuId: report.gpuId,
            cpuId: report.cpuId,
            laptopConfigurationId: meta.laptopConfigurationId || null,
            gameVersion: meta.gameVersion || null,
            resolution: report.resolution,
            preset: report.preset,
            settingsJson: {
              sourceType: 'community_submission',
              reliabilityTier: 'community_verified',
              reportId: report.id,
              notes: meta.notes || null,
            },
            upscaling: report.upscaling || 'none',
            frameGeneration: Boolean(meta.frameGeneration),
            averageFps: report.averageFps,
            low1PercentFps: report.low1PercentFps ?? null,
            sourceId: communitySource.id,
            sampleCount: 1,
            observedAt: report.createdAt,
            verificationStatus: 'verified',
          },
          select: {
            id: true,
            averageFps: true,
            low1PercentFps: true,
            verificationStatus: true,
          },
        });

        await tx.sourceRecord.upsert({
          where: {
            dataSourceId_entityType_externalId: {
              dataSourceId: communitySource.id,
              entityType: 'GameBenchmark',
              externalId: `community-report:${report.id}`,
            },
          },
          update: {
            entityId: createdBenchmark.id,
            sourceUrl: report.proofUrl || communitySource.url,
            retrievedAt: now,
            rawPayloadHash: sha256Json({ reportId: report.id, proofUrl: report.proofUrl }),
            rawPayloadJson: { reportId: report.id, proofUrl: report.proofUrl, reviewerId },
          },
          create: {
            dataSourceId: communitySource.id,
            entityType: 'GameBenchmark',
            entityId: createdBenchmark.id,
            externalId: `community-report:${report.id}`,
            sourceUrl: report.proofUrl || communitySource.url,
            retrievedAt: now,
            rawPayloadHash: sha256Json({ reportId: report.id, proofUrl: report.proofUrl }),
            rawPayloadJson: { reportId: report.id, proofUrl: report.proofUrl, reviewerId },
          },
        });
      }

      const auditLog = await tx.importAuditLog.create({
        data: {
          dataSourceId: communitySource.id,
          jobType: `community-moderation-${action}`,
          status: 'completed',
          dryRun: false,
          recordsFetched: 1,
          recordsInserted: createdBenchmark ? 1 : 0,
          recordsUpdated: 1,
          recordsSkipped: action === 'reject' ? 1 : 0,
          errorSummary: JSON.stringify({
            reportId: report.id,
            action,
            reason,
            reviewerId,
            benchmarkId: createdBenchmark?.id || null,
            moderatedAt: now.toISOString(),
          }),
          startedAt: now,
          finishedAt: now,
        },
        select: {
          id: true,
          jobType: true,
          status: true,
          errorSummary: true,
          startedAt: true,
          finishedAt: true,
        },
      });

      return { updatedReport, createdBenchmark, auditLog };
    });
  }

  return {
    findEntitiesForSubmission,
    findDuplicateOrPeerReports,
    findPeerVerifiedBenchmarks,
    createCommunityReport,
    listReportsByUser,
    findReportById,
    updateReportSettingsJson,
    listModerationQueue,
    listApprovedCommunityBenchmarks,
    listModerationAuditLogs,
    moderateReportTransaction,
  };
}
