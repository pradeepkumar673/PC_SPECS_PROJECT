import 'dotenv/config';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { createHttpClient } from '../src/integrations/httpClient.js';
import { createSteamStoreAdapter } from '../src/integrations/steamStoreAdapter.js';
import { createPcgamingWikiAdapter } from '../src/integrations/pcgamingwikiAdapter.js';
import { parseCsv } from '../src/integrations/csv.js';
import { MANUAL_IMPORT_SCHEMAS } from '../src/integrations/manualImportSchemas.js';
import { importManualDataset, importSteamGames } from '../src/integrations/importPipeline.js';
import { curateRecord } from '../src/integrations/curation.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const templatesDir = path.resolve(__dirname, '../data/templates');
const fixturesDir = path.resolve(__dirname, './fixtures');

const envFileExists = fs.stat(path.resolve(__dirname, '../.env')).then(
  () => true,
  () => false
);
const databaseUrl = process.env.DATABASE_URL || '';
const hasConfiguredDbUrl =
  ((await envFileExists) || process.env.REQUIRE_DB_TESTS === '1') &&
  databaseUrl.startsWith('postgresql://');

describe('HTTP client resilience (timeout, rate limit, malformed payload)', () => {
  it('retries on 429 rate limit using Retry-After and succeeds', async () => {
    const sleepCalls = [];
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 429,
        headers: { get: (name) => (name === 'retry-after' ? '1' : null) },
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ ok: true }),
      });

    const client = createHttpClient({
      fetchImpl: fetchMock,
      sleepImpl: async (ms) => {
        sleepCalls.push(ms);
      },
      minIntervalMs: 0,
      maxRetries: 2,
      baseBackoffMs: 100,
    });

    const result = await client.requestJson('https://example.invalid/api');
    expect(result).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sleepCalls).toContain(1000);
  });

  it('throws ProviderTimeoutError after exhausting retries on AbortError', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValue(Object.assign(new Error('Aborted'), { name: 'AbortError' }));

    const client = createHttpClient({
      fetchImpl: fetchMock,
      sleepImpl: async () => {},
      minIntervalMs: 0,
      timeoutMs: 25,
      maxRetries: 1,
      baseBackoffMs: 10,
    });

    await expect(client.requestJson('https://example.invalid/slow')).rejects.toMatchObject({
      code: 'PROVIDER_TIMEOUT',
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('throws ProviderPayloadError when response JSON parsing fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError('Unexpected token <');
      },
    });

    const client = createHttpClient({
      fetchImpl: fetchMock,
      sleepImpl: async () => {},
      minIntervalMs: 0,
      maxRetries: 0,
    });

    await expect(client.requestJson('https://example.invalid/bad-json')).rejects.toMatchObject({
      code: 'PROVIDER_MALFORMED_PAYLOAD',
    });
  });
});

describe('Steam Store & PCGamingWiki adapters (recorded fixtures)', () => {
  it('normalizes recorded Steam appdetails fixture with provenance and separate requirements', async () => {
    const rawFixture = JSON.parse(
      await fs.readFile(path.join(fixturesDir, 'steam_appdetails_730.json'), 'utf8')
    );

    const adapter = createSteamStoreAdapter({
      httpClient: { requestJson: vi.fn().mockResolvedValue(rawFixture) },
      enabled: true,
      clock: () => new Date('2026-12-14T10:00:00.000Z'),
    });

    const outcome = await adapter.fetchGameByAppId(730);
    expect(outcome.status).toBe('ok');
    expect(outcome.data.title).toBe('Counter-Strike 2');
    expect(outcome.data.appId).toBe(730);
    expect(outcome.data.slug).toBe('counter-strike-2-730');
    expect(outcome.data.requirements).toHaveLength(2);
    expect(outcome.data.requirements[0]).toMatchObject({
      requirementType: 'minimum',
      ramGb: 8,
      storageGb: 85,
    });
    expect(outcome.data.requirements[1]).toMatchObject({
      requirementType: 'recommended',
      ramGb: 16,
      storageGb: 85,
    });
    expect(outcome.source.rawPayloadHash).toHaveLength(64);
    expect(outcome.source.retrievedAt.toISOString()).toBe('2026-12-14T10:00:00.000Z');
  });

  it('returns disabled status cleanly without fake data when adapter is disabled', async () => {
    const steamAdapter = createSteamStoreAdapter({
      httpClient: { requestJson: vi.fn() },
      enabled: false,
    });
    const steamResult = await steamAdapter.fetchGameByAppId(730);
    expect(steamResult).toMatchObject({ status: 'disabled', data: null });

    const pcgwDisabled = createPcgamingWikiAdapter({
      httpClient: { requestJson: vi.fn() },
      enabled: false,
      nonCommercialAcknowledged: false,
    });
    expect(await pcgwDisabled.fetchBySteamAppId(730)).toMatchObject({
      status: 'disabled',
      data: null,
    });

    const pcgwUnacked = createPcgamingWikiAdapter({
      httpClient: { requestJson: vi.fn() },
      enabled: true,
      nonCommercialAcknowledged: false,
    });
    expect(await pcgwUnacked.fetchBySteamAppId(730)).toMatchObject({
      status: 'disabled',
      data: null,
    });
  });

  it('normalizes PCGamingWiki fixture when explicitly enabled and license-acknowledged', async () => {
    const rawFixture = JSON.parse(
      await fs.readFile(path.join(fixturesDir, 'pcgw_cargo_sample.json'), 'utf8')
    );

    const adapter = createPcgamingWikiAdapter({
      httpClient: { requestJson: vi.fn().mockResolvedValue(rawFixture) },
      enabled: true,
      nonCommercialAcknowledged: true,
      clock: () => new Date('2026-12-14T10:00:00.000Z'),
    });

    const outcome = await adapter.fetchBySteamAppId(730);
    expect(outcome.status).toBe('ok');
    expect(outcome.data).toMatchObject({
      pageName: 'Counter-Strike 2',
      steamAppId: 730,
    });
    expect(outcome.source.licenseNotes).toContain('CC BY-NC-SA 4.0');
  });

  it('returns unavailable status on malformed Steam payload instead of throwing', async () => {
    const adapter = createSteamStoreAdapter({
      httpClient: {
        requestJson: vi.fn().mockResolvedValue({ 730: { success: true, data: { invalid: true } } }),
      },
      enabled: true,
    });

    const outcome = await adapter.fetchGameByAppId(730);
    expect(outcome.status).toBe('unavailable');
    expect(outcome.error.code).toBe('PROVIDER_MALFORMED_PAYLOAD');
  });
});

describe('Manual CSV/JSON templates & validation rules', () => {
  it('validates all CSV and JSON templates in server/data/templates', async () => {
    for (const kind of ['cpus', 'gpus', 'laptops', 'benchmarks']) {
      const schema = MANUAL_IMPORT_SCHEMAS[kind];
      const csvRows = parseCsv(
        await fs.readFile(path.join(templatesDir, `${kind}.template.csv`), 'utf8')
      );
      const jsonRows = JSON.parse(
        await fs.readFile(path.join(templatesDir, `${kind}.template.json`), 'utf8')
      );

      expect(csvRows.length).toBeGreaterThanOrEqual(1);
      expect(jsonRows.length).toBeGreaterThanOrEqual(1);

      for (const row of [...csvRows, ...jsonRows]) {
        const parsed = schema.safeParse(row);
        expect(parsed.success, `Template ${kind} failed validation`).toBe(true);
      }
    }
  });

  it('keeps unknown optional values as null and rejects missing license attribution or invalid units', () => {
    const cpuWithUnknowns = MANUAL_IMPORT_SCHEMAS.cpus.safeParse({
      vendor: 'Intel',
      model: 'Core i5-12450H',
      cores: 8,
      threads: 12,
      baseClockMhz: '',
      boostClockMhz: 'unknown',
      sourceName: 'INTEL_ARK',
      sourceUrl: 'https://ark.intel.com/example',
      licenseNotes: 'Official public specification sheet summary',
      retrievedAt: '2026-12-14T00:00:00.000Z',
    });
    expect(cpuWithUnknowns.success).toBe(true);
    expect(cpuWithUnknowns.data.baseClockMhz).toBeNull();
    expect(cpuWithUnknowns.data.boostClockMhz).toBeNull();

    const invalidCpu = MANUAL_IMPORT_SCHEMAS.cpus.safeParse({
      vendor: 'Intel',
      model: 'Bad CPU',
      cores: 8,
      threads: 4,
      sourceName: 'INTEL_ARK',
      sourceUrl: 'https://ark.intel.com/example',
      licenseNotes: 'Spec sheet',
      retrievedAt: '2026-12-14T00:00:00.000Z',
    });
    expect(invalidCpu.success).toBe(false);

    const missingLicenseGpu = MANUAL_IMPORT_SCHEMAS.gpus.safeParse({
      vendor: 'NVIDIA',
      model: 'RTX 4060',
      deviceClass: 'laptop',
      vramGb: 8,
      sourceName: 'NVIDIA',
      sourceUrl: 'https://nvidia.com',
      licenseNotes: '',
      retrievedAt: '2026-12-14T00:00:00.000Z',
    });
    expect(missingLicenseGpu.success).toBe(false);
  });
});

describe('Import pipeline (dry-run, batch limit, checkpoint/resume, deduplication, curation)', () => {
  it('supports dry-run, batch limit, checkpoint/resume, and deduplication with recorded fixtures', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'gip-import-test-'));
    const checkpointPath = path.join(tmpDir, 'steam-checkpoint.json');
    const rawFixture730 = JSON.parse(
      await fs.readFile(path.join(fixturesDir, 'steam_appdetails_730.json'), 'utf8')
    );

    const rawFixture570 = {
      570: {
        success: true,
        data: {
          ...rawFixture730['730'].data,
          name: 'Dota 2',
          steam_appid: 570,
        },
      },
    };

    const adapter = createSteamStoreAdapter({
      httpClient: {
        requestJson: vi.fn(async (url) => (url.includes('730') ? rawFixture730 : rawFixture570)),
      },
      enabled: true,
      clock: () => new Date('2026-12-14T10:00:00.000Z'),
    });

    // Dry-run validates without writing checkpoint or DB rows
    const drySummary = await importSteamGames({
      prisma: null,
      adapter,
      appIds: [730, 570],
      dryRun: true,
      checkpointPath,
    });
    expect(drySummary.dryRun).toBe(true);
    expect(drySummary.inserted).toBe(2);
    await expect(fs.stat(checkpointPath)).rejects.toThrow();

    // Simulated stateful Prisma store to test limit + resume + deduplication
    const gamesByAppId = new Map();
    const sourceRecordsByKey = new Map();
    const mockPrisma = {
      dataSource: { upsert: vi.fn(async ({ create }) => ({ id: 'ds-steam', ...create })) },
      sourceRecord: {
        findUnique: vi.fn(async ({ where }) => {
          const k = `${where.dataSourceId_entityType_externalId.entityType}:${where.dataSourceId_entityType_externalId.externalId}`;
          return sourceRecordsByKey.get(k) || null;
        }),
        upsert: vi.fn(async ({ where, create, update }) => {
          const k = `${where.dataSourceId_entityType_externalId.entityType}:${where.dataSourceId_entityType_externalId.externalId}`;
          const next = { ...(sourceRecordsByKey.get(k) || create), ...update };
          sourceRecordsByKey.set(k, next);
          return next;
        }),
      },
      game: {
        findUnique: vi.fn(async ({ where }) => gamesByAppId.get(where.appId) || null),
        upsert: vi.fn(async ({ where, create, update }) => {
          const existing = gamesByAppId.get(where.appId);
          const next = existing
            ? { ...existing, ...update }
            : { id: `game-${where.appId}`, ...create };
          gamesByAppId.set(where.appId, next);
          return next;
        }),
      },
      gameRequirement: { upsert: vi.fn(async ({ create }) => create) },
      importAuditLog: { create: vi.fn(async ({ data }) => data) },
    };

    // Batch 1 (limit=1 -> imports 730 and saves checkpoint)
    const batch1 = await importSteamGames({
      prisma: mockPrisma,
      adapter,
      appIds: [730, 570],
      limit: 1,
      checkpointPath,
      resume: true,
    });
    expect(batch1.processedCount).toBe(1);
    expect(batch1.inserted).toBe(1);
    expect(batch1.checkpointCursor).toBe('730');

    // Batch 2 (resume=true -> skips 730 via checkpoint, imports 570)
    const batch2 = await importSteamGames({
      prisma: mockPrisma,
      adapter,
      appIds: [730, 570],
      limit: 1,
      checkpointPath,
      resume: true,
    });
    expect(batch2.processedCount).toBe(1);
    expect(batch2.inserted).toBe(1);
    expect(batch2.checkpointCursor).toBe('570');

    // Re-run without resume -> deduplicates via rawPayloadHash
    const dedupeRun = await importSteamGames({
      prisma: mockPrisma,
      adapter,
      appIds: [730, 570],
      resume: false,
    });
    expect(dedupeRun.skipped).toBe(2);
    expect(dedupeRun.inserted).toBe(0);
    expect(dedupeRun.updated).toBe(0);

    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it('enforces admin/moderator role on curateRecord and allows setting unknown fields to null', async () => {
    const mockPrisma = {
      laptopConfiguration: {
        update: vi.fn(async ({ where, data }) => ({ id: where.id, ...data })),
      },
    };

    await expect(
      curateRecord({
        prisma: mockPrisma,
        actor: { id: 'u1', role: 'user' },
        entityType: 'LaptopConfiguration',
        entityId: 'cfg-1',
        updates: { gpuTgpW: null },
        verificationStatus: 'unverified',
      })
    ).rejects.toMatchObject({ code: 'FORBIDDEN', status: 403 });

    const curated = await curateRecord({
      prisma: mockPrisma,
      actor: { id: 'admin-1', role: 'admin' },
      entityType: 'LaptopConfiguration',
      entityId: 'cfg-1',
      updates: { gpuTgpW: null },
      verificationStatus: 'unverified',
    });
    expect(curated).toEqual({
      id: 'cfg-1',
      gpuTgpW: null,
      verificationStatus: 'unverified',
    });
  });
});

describe.runIf(hasConfiguredDbUrl)(
  'End-to-end import persistence with provenance (PostgreSQL integration)',
  () => {
    let prisma;
    const testSlugPrefix = 'counter-strike-2-730';

    beforeAll(async () => {
      prisma = new PrismaClient();
      await prisma.$connect();
    });

    afterAll(async () => {
      if (prisma) {
        const importedGame = await prisma.game.findUnique({ where: { slug: testSlugPrefix } });
        if (importedGame) {
          await prisma.gameRequirement.deleteMany({ where: { gameId: importedGame.id } });
          await prisma.game.delete({ where: { id: importedGame.id } });
        }
        await prisma.sourceRecord.deleteMany({
          where: { entityType: 'Game', externalId: '730' },
        });
        await prisma.importAuditLog.deleteMany({
          where: { jobType: { in: ['steam-appdetails-import', 'manual-cpus-import'] } },
        });
        await prisma.dataSource.deleteMany({
          where: { name: 'STEAM_STORE_APPDETAILS' },
        });
        await prisma.$disconnect();
      }
    });

    it('imports Steam fixture with provenance, creates zero benchmarks, and deduplicates on repeat', async () => {
      const rawFixture = JSON.parse(
        await fs.readFile(path.join(fixturesDir, 'steam_appdetails_730.json'), 'utf8')
      );
      const adapter = createSteamStoreAdapter({
        httpClient: { requestJson: vi.fn().mockResolvedValue(rawFixture) },
        enabled: true,
        clock: () => new Date('2026-12-14T10:00:00.000Z'),
      });

      const beforeBenchmarks = await prisma.gameBenchmark.count();
      const firstRun = await importSteamGames({
        prisma,
        adapter,
        appIds: [730],
      });

      expect(firstRun.inserted).toBe(1);
      expect(firstRun.failed).toBe(0);

      const game = await prisma.game.findUnique({
        where: { appId: 730 },
        include: { requirements: true, source: true },
      });
      expect(game).not.toBeNull();
      expect(game.requirements).toHaveLength(2);
      expect(game.source.name).toBe('STEAM_STORE_APPDETAILS');

      const srcRecord = await prisma.sourceRecord.findFirst({
        where: { entityType: 'Game', entityId: game.id, externalId: '730' },
      });
      expect(srcRecord).not.toBeNull();
      expect(srcRecord.rawPayloadHash).toHaveLength(64);

      const afterBenchmarks = await prisma.gameBenchmark.count();
      expect(afterBenchmarks).toBe(beforeBenchmarks);

      // Second run deduplicates via rawPayloadHash
      const secondRun = await importSteamGames({
        prisma,
        adapter,
        appIds: [730],
      });
      expect(secondRun.skipped).toBe(1);
      expect(secondRun.inserted).toBe(0);
      expect(secondRun.updated).toBe(0);
    });

    it('validates and executes manual dry-run import without writing rows', async () => {
      const csvRows = parseCsv(
        await fs.readFile(path.join(templatesDir, 'cpus.template.csv'), 'utf8')
      );
      const beforeCpus = await prisma.cPU.count();
      const drySummary = await importManualDataset({
        prisma,
        kind: 'cpus',
        records: csvRows,
        dryRun: true,
      });
      const afterCpus = await prisma.cPU.count();

      expect(drySummary.dryRun).toBe(true);
      expect(drySummary.failed).toBe(0);
      expect(drySummary.inserted).toBe(1);
      expect(afterCpus).toBe(beforeCpus);
    });
  }
);
