import fs from 'node:fs/promises';
import path from 'node:path';
import { computePayloadHash } from './providerBase.js';
import { STEAM_SOURCE_META } from './steamStoreAdapter.js';
import { MANUAL_IMPORT_SCHEMAS } from './manualImportSchemas.js';

async function loadCheckpoint(checkpointPath) {
  if (!checkpointPath) return { completedIds: [], lastCursor: null };
  try {
    const raw = await fs.readFile(checkpointPath, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      lastCursor: parsed.lastCursor ?? null,
    };
  } catch (err) {
    if (err.code === 'ENOENT') {
      return { completedIds: [], lastCursor: null };
    }
    throw err;
  }
}

async function saveCheckpoint(checkpointPath, state) {
  if (!checkpointPath) return;
  await fs.mkdir(path.dirname(checkpointPath), { recursive: true });
  await fs.writeFile(checkpointPath, JSON.stringify(state, null, 2), 'utf8');
}

async function ensureDataSource(prisma, { name, url, licenseNotes, retrievedAt }) {
  return prisma.dataSource.upsert({
    where: { name },
    update: { url, licenseNotes, retrievedAt },
    create: { name, url, licenseNotes, retrievedAt },
  });
}

async function findExistingSourceRecord(prisma, { dataSourceId, entityType, externalId }) {
  if (!prisma) return null;
  return prisma.sourceRecord.findUnique({
    where: {
      dataSourceId_entityType_externalId: {
        dataSourceId,
        entityType,
        externalId,
      },
    },
  });
}

async function recordAuditSummary(prisma, auditData) {
  if (!prisma) return null;
  return prisma.importAuditLog.create({ data: auditData });
}

/**
 * Imports Steam Store game metadata & official requirements using a SteamStoreAdapter.
 * Supports dry-run, batch limit, checkpoint/resume, deduplication via rawPayloadHash,
 * and graceful handling when the provider is disabled or unavailable.
 */
export async function importSteamGames({
  prisma = null,
  adapter,
  appIds = [],
  dryRun = false,
  limit = null,
  checkpointPath = null,
  resume = false,
} = {}) {
  const startedAt = new Date();
  const checkpoint = resume
    ? await loadCheckpoint(checkpointPath)
    : { completedIds: [], lastCursor: null };
  const completedSet = new Set(checkpoint.completedIds.map(String));

  const pendingIds = appIds.map(String).filter((id) => !completedSet.has(id));
  const batchIds = limit && limit > 0 ? pendingIds.slice(0, limit) : pendingIds;

  const summary = {
    jobType: 'steam-appdetails-import',
    dryRun,
    requestedCount: appIds.length,
    processedCount: 0,
    inserted: 0,
    updated: 0,
    skipped: 0,
    failed: 0,
    disabled: false,
    checkpointCursor: checkpoint.lastCursor,
    errors: [],
    results: [],
  };

  let dataSource = null;
  if (prisma && !dryRun) {
    dataSource = await ensureDataSource(prisma, {
      ...STEAM_SOURCE_META,
      retrievedAt: startedAt,
    });
  } else if (prisma && dryRun) {
    dataSource = await prisma.dataSource.findUnique({
      where: { name: STEAM_SOURCE_META.name },
    });
  }

  for (const appId of batchIds) {
    summary.processedCount += 1;
    const outcome = await adapter.fetchGameByAppId(appId);

    if (outcome.status === 'disabled') {
      summary.disabled = true;
      summary.skipped += 1;
      summary.results.push({ appId, status: 'disabled', reason: outcome.reason });
      break;
    }

    if (outcome.status === 'not_found') {
      summary.skipped += 1;
      summary.results.push({ appId, status: 'not_found' });
      completedSet.add(appId);
      summary.checkpointCursor = appId;
      if (!dryRun) {
        await saveCheckpoint(checkpointPath, {
          completedIds: [...completedSet],
          lastCursor: appId,
        });
      }
      continue;
    }

    if (outcome.status === 'unavailable' || outcome.status !== 'ok') {
      summary.failed += 1;
      const errMsg = outcome.error?.message || 'Provider unavailable';
      summary.errors.push({ appId, error: errMsg });
      summary.results.push({ appId, status: 'unavailable', error: errMsg });
      continue;
    }

    const { source, data } = outcome;
    const existingRecord = dataSource
      ? await findExistingSourceRecord(prisma, {
          dataSourceId: dataSource.id,
          entityType: 'Game',
          externalId: source.externalId,
        })
      : null;

    if (existingRecord && existingRecord.rawPayloadHash === source.rawPayloadHash) {
      summary.skipped += 1;
      summary.results.push({ appId, status: 'skipped_unchanged', slug: data.slug });
      completedSet.add(appId);
      summary.checkpointCursor = appId;
      if (!dryRun) {
        await saveCheckpoint(checkpointPath, {
          completedIds: [...completedSet],
          lastCursor: appId,
        });
      }
      continue;
    }

    if (dryRun || !prisma) {
      if (existingRecord) {
        summary.updated += 1;
      } else {
        summary.inserted += 1;
      }
      summary.results.push({
        appId,
        status: dryRun ? 'dry_run_valid' : 'validated',
        slug: data.slug,
        requirementsCount: data.requirements.length,
      });
      continue;
    }

    const existingGame = await prisma.game.findUnique({ where: { appId: data.appId } });

    const game = await prisma.game.upsert({
      where: { appId: data.appId },
      update: {
        title: data.title,
        developer: data.developer,
        publisher: data.publisher,
        releaseDate: data.releaseDate,
        genres: data.genres,
        coverUrl: data.coverUrl,
        sourceMetadata: data.sourceMetadata,
        verificationStatus: data.verificationStatus,
        sourceId: dataSource.id,
      },
      create: {
        title: data.title,
        slug: data.slug,
        appId: data.appId,
        developer: data.developer,
        publisher: data.publisher,
        releaseDate: data.releaseDate,
        genres: data.genres,
        coverUrl: data.coverUrl,
        sourceMetadata: data.sourceMetadata,
        verificationStatus: data.verificationStatus,
        sourceId: dataSource.id,
      },
    });

    for (const req of data.requirements) {
      await prisma.gameRequirement.upsert({
        where: {
          gameId_requirementType: {
            gameId: game.id,
            requirementType: req.requirementType,
          },
        },
        update: {
          cpuText: req.cpuText,
          gpuText: req.gpuText,
          ramGb: req.ramGb,
          storageGb: req.storageGb,
          notes: req.notes,
          sourceId: dataSource.id,
          retrievedAt: source.retrievedAt,
        },
        create: {
          gameId: game.id,
          requirementType: req.requirementType,
          cpuText: req.cpuText,
          gpuText: req.gpuText,
          ramGb: req.ramGb,
          storageGb: req.storageGb,
          notes: req.notes,
          sourceId: dataSource.id,
          retrievedAt: source.retrievedAt,
        },
      });
    }

    await prisma.sourceRecord.upsert({
      where: {
        dataSourceId_entityType_externalId: {
          dataSourceId: dataSource.id,
          entityType: 'Game',
          externalId: source.externalId,
        },
      },
      update: {
        entityId: game.id,
        sourceUrl: source.sourceUrl,
        retrievedAt: source.retrievedAt,
        rawPayloadHash: source.rawPayloadHash,
        rawPayloadJson: source.rawPayloadJson,
      },
      create: {
        dataSourceId: dataSource.id,
        entityType: 'Game',
        entityId: game.id,
        externalId: source.externalId,
        sourceUrl: source.sourceUrl,
        retrievedAt: source.retrievedAt,
        rawPayloadHash: source.rawPayloadHash,
        rawPayloadJson: source.rawPayloadJson,
      },
    });

    if (existingGame) {
      summary.updated += 1;
    } else {
      summary.inserted += 1;
    }

    completedSet.add(appId);
    summary.checkpointCursor = appId;
    await saveCheckpoint(checkpointPath, {
      completedIds: [...completedSet],
      lastCursor: appId,
    });

    summary.results.push({
      appId,
      status: existingGame ? 'updated' : 'inserted',
      gameId: game.id,
      slug: game.slug,
    });
  }

  if (prisma && dataSource) {
    await recordAuditSummary(prisma, {
      dataSourceId: dataSource.id,
      jobType: summary.jobType,
      status: dryRun
        ? 'dry_run'
        : summary.failed > 0 && summary.inserted === 0 && summary.updated === 0
          ? 'failed'
          : 'completed',
      dryRun,
      batchLimit: limit,
      checkpointCursor: summary.checkpointCursor,
      recordsFetched: summary.processedCount,
      recordsInserted: summary.inserted,
      recordsUpdated: summary.updated,
      recordsSkipped: summary.skipped,
      errorSummary: summary.errors.length > 0 ? JSON.stringify(summary.errors) : null,
      startedAt,
      finishedAt: new Date(),
    });
  }

  return summary;
}

function getManualRecordMeta(kind, record) {
  if (kind === 'cpus') {
    return { entityType: 'CPU', externalId: record.normalizedModelKey };
  }
  if (kind === 'gpus') {
    return { entityType: 'GPU', externalId: `${record.normalizedModelKey}:${record.deviceClass}` };
  }
  if (kind === 'laptops') {
    return { entityType: 'LaptopConfiguration', externalId: record.exactModelCode };
  }
  return {
    entityType: 'GameBenchmark',
    externalId: `${record.gameSlug}:${record.gpuNormalizedKey}:${record.gpuDeviceClass}:${record.resolution}:${record.preset}:${record.upscaling}:${record.observedAt.toISOString()}`,
  };
}

/**
 * Validates and imports curated manual CSV/JSON records (`cpus`, `gpus`, `laptops`, `benchmarks`)
 * with strict unit checks, mandatory attribution/license notes, dry-run, checkpoint, and deduplication.
 */
export async function importManualDataset({
  prisma = null,
  kind,
  records = [],
  dryRun = false,
  limit = null,
  checkpointPath = null,
  resume = false,
} = {}) {
  const schema = MANUAL_IMPORT_SCHEMAS[kind];
  if (!schema) {
    throw new Error(
      `Unsupported manual import kind "${kind}". Expected one of: cpus, gpus, laptops, benchmarks.`
    );
  }

  const startedAt = new Date();
  const checkpoint = resume
    ? await loadCheckpoint(checkpointPath)
    : { completedIds: [], lastCursor: null };
  const completedSet = new Set(checkpoint.completedIds.map(String));

  const indexedRecords = records.map((raw, index) => ({ raw, index }));
  const pending = indexedRecords.filter(({ index }) => !completedSet.has(String(index)));
  const batch = limit && limit > 0 ? pending.slice(0, limit) : pending;

  const summary = {
    jobType: `manual-${kind}-import`,
    kind,
    dryRun,
    totalRows: records.length,
    processedCount: 0,
    inserted: 0,
    updated: 0,
    skipped: 0,
    failed: 0,
    checkpointCursor: checkpoint.lastCursor,
    errors: [],
  };

  let lastDataSource = null;

  for (const { raw, index } of batch) {
    summary.processedCount += 1;
    const parsed = schema.safeParse(raw);

    if (!parsed.success) {
      summary.failed += 1;
      summary.errors.push({
        rowIndex: index,
        issues: parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`),
      });
      continue;
    }

    const record = parsed.data;
    const rawHash = computePayloadHash(raw);
    const { entityType, externalId } = getManualRecordMeta(kind, record);

    if (dryRun || !prisma) {
      if (prisma) {
        const existingSource = await prisma.dataSource.findUnique({
          where: { name: record.sourceName },
        });
        const existingSrcRecord = existingSource
          ? await findExistingSourceRecord(prisma, {
              dataSourceId: existingSource.id,
              entityType,
              externalId,
            })
          : null;
        if (existingSrcRecord?.rawPayloadHash === rawHash) {
          summary.skipped += 1;
          continue;
        }
        if (existingSrcRecord) {
          summary.updated += 1;
        } else {
          summary.inserted += 1;
        }
      } else {
        summary.inserted += 1;
      }
      continue;
    }

    const dataSource = await ensureDataSource(prisma, {
      name: record.sourceName,
      url: record.sourceUrl,
      licenseNotes: record.licenseNotes,
      retrievedAt: record.retrievedAt,
    });
    lastDataSource = dataSource;

    const existingSrcRecord = await findExistingSourceRecord(prisma, {
      dataSourceId: dataSource.id,
      entityType,
      externalId,
    });

    if (existingSrcRecord && existingSrcRecord.rawPayloadHash === rawHash) {
      summary.skipped += 1;
      completedSet.add(String(index));
      summary.checkpointCursor = String(index);
      await saveCheckpoint(checkpointPath, {
        completedIds: [...completedSet],
        lastCursor: String(index),
      });
      continue;
    }

    let entityId = null;
    let existed = false;

    try {
      if (kind === 'cpus') {
        const existing = await prisma.cPU.findUnique({
          where: { normalizedModelKey: record.normalizedModelKey },
        });
        existed = Boolean(existing);
        const saved = await prisma.cPU.upsert({
          where: { normalizedModelKey: record.normalizedModelKey },
          update: {
            vendor: record.vendor,
            model: record.model,
            cores: record.cores,
            threads: record.threads,
            baseClockMhz: record.baseClockMhz,
            boostClockMhz: record.boostClockMhz,
            benchmarkScore: record.benchmarkScore,
            benchmarkSource: record.benchmarkSource,
            verificationStatus: record.verificationStatus,
            sourceId: dataSource.id,
          },
          create: {
            vendor: record.vendor,
            model: record.model,
            normalizedModelKey: record.normalizedModelKey,
            cores: record.cores,
            threads: record.threads,
            baseClockMhz: record.baseClockMhz,
            boostClockMhz: record.boostClockMhz,
            benchmarkScore: record.benchmarkScore,
            benchmarkSource: record.benchmarkSource,
            verificationStatus: record.verificationStatus,
            sourceId: dataSource.id,
          },
        });
        entityId = saved.id;
      } else if (kind === 'gpus') {
        const existing = await prisma.gPU.findUnique({
          where: {
            normalizedModelKey_deviceClass: {
              normalizedModelKey: record.normalizedModelKey,
              deviceClass: record.deviceClass,
            },
          },
        });
        existed = Boolean(existing);
        const saved = await prisma.gPU.upsert({
          where: {
            normalizedModelKey_deviceClass: {
              normalizedModelKey: record.normalizedModelKey,
              deviceClass: record.deviceClass,
            },
          },
          update: {
            vendor: record.vendor,
            model: record.model,
            vramGb: record.vramGb,
            architecture: record.architecture,
            tgpMinW: record.tgpMinW,
            tgpMaxW: record.tgpMaxW,
            benchmarkScore: record.benchmarkScore,
            benchmarkSource: record.benchmarkSource,
            verificationStatus: record.verificationStatus,
            sourceId: dataSource.id,
          },
          create: {
            vendor: record.vendor,
            model: record.model,
            deviceClass: record.deviceClass,
            normalizedModelKey: record.normalizedModelKey,
            vramGb: record.vramGb,
            architecture: record.architecture,
            tgpMinW: record.tgpMinW,
            tgpMaxW: record.tgpMaxW,
            benchmarkScore: record.benchmarkScore,
            benchmarkSource: record.benchmarkSource,
            verificationStatus: record.verificationStatus,
            sourceId: dataSource.id,
          },
        });
        entityId = saved.id;
      } else if (kind === 'laptops') {
        const cpu = await prisma.cPU.findUnique({
          where: { normalizedModelKey: record.cpuNormalizedKey },
        });
        const gpu = await prisma.gPU.findUnique({
          where: {
            normalizedModelKey_deviceClass: {
              normalizedModelKey: record.gpuNormalizedKey,
              deviceClass: record.gpuDeviceClass,
            },
          },
        });
        if (!cpu || !gpu) {
          throw new Error(
            `Missing referenced hardware for laptop ${record.exactModelCode}: cpu=${Boolean(cpu)}, gpu=${Boolean(gpu)}`
          );
        }

        const manufacturer = await prisma.manufacturer.upsert({
          where: { normalizedName: record.manufacturerNormalized },
          update: { name: record.manufacturer },
          create: { name: record.manufacturer, normalizedName: record.manufacturerNormalized },
        });

        const family = await prisma.laptopFamily.upsert({
          where: { normalizedKey: record.familyNormalizedKey },
          update: {
            manufacturerId: manufacturer.id,
            series: record.series,
            modelFamily: record.modelFamily,
          },
          create: {
            manufacturerId: manufacturer.id,
            series: record.series,
            modelFamily: record.modelFamily,
            normalizedKey: record.familyNormalizedKey,
          },
        });

        const existing = await prisma.laptopConfiguration.findUnique({
          where: { exactModelCode: record.exactModelCode },
        });
        existed = Boolean(existing);

        const saved = await prisma.laptopConfiguration.upsert({
          where: { exactModelCode: record.exactModelCode },
          update: {
            familyId: family.id,
            cpuId: cpu.id,
            gpuId: gpu.id,
            ramGb: record.ramGb,
            ramType: record.ramType,
            storageGb: record.storageGb,
            displayResolution: record.displayResolution,
            refreshRateHz: record.refreshRateHz,
            gpuTgpW: record.gpuTgpW,
            region: record.region,
            verificationStatus: record.verificationStatus,
            sourceId: dataSource.id,
          },
          create: {
            familyId: family.id,
            exactModelCode: record.exactModelCode,
            cpuId: cpu.id,
            gpuId: gpu.id,
            ramGb: record.ramGb,
            ramType: record.ramType,
            storageGb: record.storageGb,
            displayResolution: record.displayResolution,
            refreshRateHz: record.refreshRateHz,
            gpuTgpW: record.gpuTgpW,
            region: record.region,
            verificationStatus: record.verificationStatus,
            sourceId: dataSource.id,
          },
        });
        entityId = saved.id;
      } else if (kind === 'benchmarks') {
        const game = await prisma.game.findUnique({ where: { slug: record.gameSlug } });
        const gpu = await prisma.gPU.findUnique({
          where: {
            normalizedModelKey_deviceClass: {
              normalizedModelKey: record.gpuNormalizedKey,
              deviceClass: record.gpuDeviceClass,
            },
          },
        });
        if (!game || !gpu) {
          throw new Error(
            `Missing referenced game or GPU for benchmark: game=${Boolean(game)}, gpu=${Boolean(gpu)}`
          );
        }

        const cpu = record.cpuNormalizedKey
          ? await prisma.cPU.findUnique({ where: { normalizedModelKey: record.cpuNormalizedKey } })
          : null;
        const laptop = record.exactModelCode
          ? await prisma.laptopConfiguration.findUnique({
              where: { exactModelCode: record.exactModelCode },
            })
          : null;

        existed = Boolean(existingSrcRecord?.entityId);
        if (existed) {
          const updated = await prisma.gameBenchmark.update({
            where: { id: existingSrcRecord.entityId },
            data: {
              cpuId: cpu?.id || null,
              laptopConfigurationId: laptop?.id || null,
              gameVersion: record.gameVersion,
              resolution: record.resolution,
              preset: record.preset,
              upscaling: record.upscaling,
              frameGeneration: record.frameGeneration,
              averageFps: record.averageFps,
              low1PercentFps: record.low1PercentFps,
              sampleCount: record.sampleCount,
              observedAt: record.observedAt,
              verificationStatus: record.verificationStatus,
              sourceId: dataSource.id,
            },
          });
          entityId = updated.id;
        } else {
          const created = await prisma.gameBenchmark.create({
            data: {
              gameId: game.id,
              gpuId: gpu.id,
              cpuId: cpu?.id || null,
              laptopConfigurationId: laptop?.id || null,
              gameVersion: record.gameVersion,
              resolution: record.resolution,
              preset: record.preset,
              upscaling: record.upscaling,
              frameGeneration: record.frameGeneration,
              averageFps: record.averageFps,
              low1PercentFps: record.low1PercentFps,
              sampleCount: record.sampleCount,
              observedAt: record.observedAt,
              verificationStatus: record.verificationStatus,
              sourceId: dataSource.id,
            },
          });
          entityId = created.id;
        }
      }
    } catch (err) {
      summary.failed += 1;
      summary.errors.push({ rowIndex: index, error: err.message });
      continue;
    }

    await prisma.sourceRecord.upsert({
      where: {
        dataSourceId_entityType_externalId: {
          dataSourceId: dataSource.id,
          entityType,
          externalId,
        },
      },
      update: {
        entityId,
        sourceUrl: record.sourceUrl,
        retrievedAt: record.retrievedAt,
        rawPayloadHash: rawHash,
        rawPayloadJson: raw,
      },
      create: {
        dataSourceId: dataSource.id,
        entityType,
        entityId,
        externalId,
        sourceUrl: record.sourceUrl,
        retrievedAt: record.retrievedAt,
        rawPayloadHash: rawHash,
        rawPayloadJson: raw,
      },
    });

    if (existed) {
      summary.updated += 1;
    } else {
      summary.inserted += 1;
    }

    completedSet.add(String(index));
    summary.checkpointCursor = String(index);
    await saveCheckpoint(checkpointPath, {
      completedIds: [...completedSet],
      lastCursor: String(index),
    });
  }

  if (prisma && lastDataSource) {
    await recordAuditSummary(prisma, {
      dataSourceId: lastDataSource.id,
      jobType: summary.jobType,
      status: dryRun
        ? 'dry_run'
        : summary.failed > 0 && summary.inserted === 0 && summary.updated === 0
          ? 'failed'
          : 'completed',
      dryRun,
      batchLimit: limit,
      checkpointCursor: summary.checkpointCursor,
      recordsFetched: summary.processedCount,
      recordsInserted: summary.inserted,
      recordsUpdated: summary.updated,
      recordsSkipped: summary.skipped,
      errorSummary: summary.errors.length > 0 ? JSON.stringify(summary.errors) : null,
      startedAt,
      finishedAt: new Date(),
    });
  }

  return summary;
}
