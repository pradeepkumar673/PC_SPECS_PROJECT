import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { runSeed } from '../prisma/seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.resolve(__dirname, '../prisma/schema.prisma');
const migrationPath = path.resolve(
  __dirname,
  '../prisma/migrations/20261214000000_init/migration.sql'
);

const envFileExists = fs.existsSync(path.resolve(__dirname, '../.env'));
const databaseUrl = process.env.DATABASE_URL || '';
const hasConfiguredDbUrl =
  (envFileExists || process.env.REQUIRE_DB_TESTS === '1') &&
  databaseUrl.startsWith('postgresql://');

const requireDbTests = process.env.REQUIRE_DB_TESTS === '1';

describe('Prisma schema & seed invariants (static)', () => {
  const schemaText = fs.readFileSync(schemaPath, 'utf8');
  const migrationText = fs.readFileSync(migrationPath, 'utf8');

  it('defines all required core entities and PostgreSQL enums', () => {
    const expectedModels = [
      'User',
      'DataSource',
      'SourceRecord',
      'ImportAuditLog',
      'Manufacturer',
      'LaptopFamily',
      'CPU',
      'GPU',
      'LaptopConfiguration',
      'Game',
      'GameRequirement',
      'GameBenchmark',
      'GameSettingProfile',
      'SettingRecommendationRule',
      'CompatibilityEvaluation',
      'UserHardwareProfile',
      'CommunityBenchmarkReport',
    ];
    for (const model of expectedModels) {
      expect(schemaText).toContain(`model ${model} {`);
    }

    const expectedEnums = [
      'UserRole',
      'GpuDeviceClass',
      'RequirementType',
      'VerificationStatus',
      'ModerationStatus',
      'EvaluationMethod',
      'ConfidenceLevel',
    ];
    for (const enumName of expectedEnums) {
      expect(schemaText).toContain(`enum ${enumName} {`);
    }
  });

  it('includes PostgreSQL CHECK constraints in the initial migration', () => {
    expect(migrationText).toContain('CONSTRAINT "CPU_threads_gte_cores"');
    expect(migrationText).toContain('CONSTRAINT "GPU_tgp_range_valid"');
    expect(migrationText).toContain('CONSTRAINT "GameBenchmark_fps_and_samples_valid"');
  });

  it('never inserts fabricated GameBenchmark FPS records during seed', async () => {
    const makeUpsertMock = (prefix) =>
      vi.fn(async ({ create }) => ({ id: `${prefix}-id`, ...create }));

    const mockPrisma = {
      dataSource: { upsert: makeUpsertMock('ds') },
      manufacturer: { upsert: makeUpsertMock('mfg') },
      laptopFamily: { upsert: makeUpsertMock('fam') },
      cPU: { upsert: makeUpsertMock('cpu') },
      gPU: { upsert: makeUpsertMock('gpu') },
      laptopConfiguration: { upsert: makeUpsertMock('cfg') },
      game: { upsert: makeUpsertMock('game') },
      gameRequirement: { upsert: makeUpsertMock('req') },
      gameSettingProfile: { upsert: makeUpsertMock('gsp') },
      settingRecommendationRule: {
        deleteMany: vi.fn(async () => ({ count: 0 })),
        createMany: vi.fn(async () => ({ count: 4 })),
      },
      sourceRecord: { upsert: makeUpsertMock('src') },
      importAuditLog: { create: vi.fn(async ({ data }) => ({ id: 'audit-id', ...data })) },
      gameBenchmark: {
        create: vi.fn(),
        upsert: vi.fn(),
        createMany: vi.fn(),
      },
    };

    const summary = await runSeed(mockPrisma);

    expect(summary.gameBenchmarks).toBe(0);
    expect(mockPrisma.gameBenchmark.create).not.toHaveBeenCalled();
    expect(mockPrisma.gameBenchmark.upsert).not.toHaveBeenCalled();
    expect(mockPrisma.gameBenchmark.createMany).not.toHaveBeenCalled();
  });
});

describe.runIf(hasConfiguredDbUrl || requireDbTests)(
  'PostgreSQL schema constraints & idempotent seed (integration)',
  () => {
    let prisma;

    beforeAll(async () => {
      prisma = new PrismaClient();
      await prisma.$connect();
    });

    afterAll(async () => {
      if (prisma) {
        await prisma.$disconnect();
      }
    });

    it('runs seed twice safely (idempotent) with zero fabricated benchmarks', async () => {
      await runSeed(prisma);
      const firstCounts = {
        manufacturers: await prisma.manufacturer.count(),
        families: await prisma.laptopFamily.count(),
        configs: await prisma.laptopConfiguration.count(),
        games: await prisma.game.count(),
        benchmarks: await prisma.gameBenchmark.count(),
      };

      await runSeed(prisma);
      const secondCounts = {
        manufacturers: await prisma.manufacturer.count(),
        families: await prisma.laptopFamily.count(),
        configs: await prisma.laptopConfiguration.count(),
        games: await prisma.game.count(),
        benchmarks: await prisma.gameBenchmark.count(),
      };

      expect(secondCounts).toEqual(firstCounts);
      expect(firstCounts.benchmarks).toBe(0);
    });

    it('keeps laptop, desktop, and integrated GPU classes distinct', async () => {
      const rtx4060Variants = await prisma.gPU.findMany({
        where: { normalizedModelKey: 'nvidia-geforce-rtx-4060-sample' },
      });
      const classes = rtx4060Variants.map((g) => g.deviceClass).sort();
      expect(classes).toEqual(['desktop', 'laptop']);
    });

    it('enforces unique exactModelCode on LaptopConfiguration', async () => {
      const existing = await prisma.laptopConfiguration.findUniqueOrThrow({
        where: { exactModelCode: 'SAMPLE-82Y90001US' },
      });

      await expect(
        prisma.laptopConfiguration.create({
          data: {
            familyId: existing.familyId,
            exactModelCode: 'SAMPLE-82Y90001US',
            cpuId: existing.cpuId,
            gpuId: existing.gpuId,
            ramGb: 16,
            storageGb: 512,
            displayResolution: '1920x1080',
          },
        })
      ).rejects.toThrow();
    });

    it('enforces unique slug on Game', async () => {
      await expect(
        prisma.game.create({
          data: {
            title: 'Duplicate Slug Test',
            slug: 'sample-action-rpg-dev-fixture',
            genres: ['RPG'],
          },
        })
      ).rejects.toThrow();
    });

    it('enforces foreign keys on LaptopConfiguration', async () => {
      await expect(
        prisma.laptopConfiguration.create({
          data: {
            familyId: 'non-existent-family-id',
            exactModelCode: 'INVALID-FK-TEST',
            cpuId: 'non-existent-cpu-id',
            gpuId: 'non-existent-gpu-id',
            ramGb: 16,
            storageGb: 512,
            displayResolution: '1920x1080',
          },
        })
      ).rejects.toThrow();
    });

    it('rejects invalid GpuDeviceClass enum values and invalid CHECK constraints', async () => {
      await expect(
        prisma.$executeRawUnsafe(
          `INSERT INTO "GPU" ("id", "vendor", "model", "deviceClass", "normalizedModelKey", "vramGb")
           VALUES ('bad-gpu-id', 'Test', 'Test GPU', 'handheld', 'test-bad-class', 8)`
        )
      ).rejects.toThrow();

      await expect(
        prisma.$executeRawUnsafe(
          `INSERT INTO "CPU" ("id", "vendor", "model", "normalizedModelKey", "cores", "threads")
           VALUES ('bad-cpu-id', 'Test', 'Bad CPU', 'test-bad-cpu', 8, 4)`
        )
      ).rejects.toThrow();
    });
  }
);
