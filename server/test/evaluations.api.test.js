import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { createApp } from '../src/app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envFileExists = fs.existsSync(path.resolve(__dirname, '../.env'));
const databaseUrl = process.env.DATABASE_URL || '';
const hasConfiguredDbUrl =
  (envFileExists || process.env.REQUIRE_DB_TESTS === '1') &&
  databaseUrl.startsWith('postgresql://');

const TEST_ENV = {
  NODE_ENV: 'test',
  PORT: '5000',
  CLIENT_ORIGIN: 'http://localhost:5173',
  COOKIE_SECURE: 'false',
  DATABASE_URL: databaseUrl || 'postgresql://postgres:placeholder@localhost:5432/gip_test',
  JWT_SECRET: 'step-08-supertest-jwt-secret-key-at-least-32-chars',
};

describe('Step 08 Evaluation OpenAPI & validation', () => {
  const app = createApp({
    envSource: TEST_ENV,
    prisma: {},
    rateLimitOptions: { enabled: false },
  });

  it('documents /evaluations/compatibility, /evaluations/fps, /evaluations/settings, laptop overview/compare, and /evaluations/{id} in OpenAPI', async () => {
    const res = await request(app).get('/api/docs/openapi.json');
    expect(res.status).toBe(200);
    expect(res.body.paths['/evaluations/compatibility']).toBeDefined();
    expect(res.body.paths['/evaluations/fps']).toBeDefined();
    expect(res.body.paths['/evaluations/settings']).toBeDefined();
    expect(res.body.paths['/evaluations/laptop/{configurationId}/overview']).toBeDefined();
    expect(res.body.paths['/evaluations/laptops/compare']).toBeDefined();
    expect(res.body.paths['/evaluations/{id}']).toBeDefined();
    expect(res.body.paths['/games/{id}/benchmarks']).toBeDefined();
    expect(res.body.paths['/games/{id}/settings']).toBeDefined();
  });

  it('rejects invalid evaluation payloads (neither or both hardware inputs)', async () => {
    const emptyRes = await request(app).post('/api/evaluations/compatibility').send({
      gameId: 'game-1',
      resolution: '1920x1080',
      targetFps: 60,
    });
    expect(emptyRes.status).toBe(400);
    expect(emptyRes.body.error.code).toBe('VALIDATION_ERROR');

    const bothRes = await request(app)
      .post('/api/evaluations/compatibility')
      .send({
        gameId: 'game-1',
        laptopConfigurationId: 'cfg-1',
        customSpecs: { ramGb: 16, cpuLabel: 'CPU', gpuLabel: 'GPU' },
        resolution: 'bad-format',
      });
    expect(bothRes.status).toBe(400);
  });
});

describe.runIf(hasConfiguredDbUrl)(
  'Step 08 PostgreSQL-backed Compatibility Evaluations & Provenance',
  () => {
    const prisma = new PrismaClient();
    const app = createApp({
      envSource: TEST_ENV,
      prisma,
      rateLimitOptions: { enabled: false },
    });

    const createdEvaluationIds = [];
    const createdEmails = [];

    beforeAll(async () => {
      await prisma.$connect();
    });

    afterAll(async () => {
      if (createdEvaluationIds.length > 0) {
        await prisma.compatibilityEvaluation.deleteMany({
          where: { id: { in: createdEvaluationIds } },
        });
      }
      if (createdEmails.length > 0) {
        await prisma.user.deleteMany({
          where: { email: { in: createdEmails } },
        });
      }
      await prisma.$disconnect();
    });

    it('creates and retrieves an exact laptop compatibility evaluation with provenance and no FPS claims', async () => {
      const gamesRes = await request(app).get('/api/games');
      const laptopsRes = await request(app).get('/api/hardware/laptops/search?q=SAMPLE-82Y90001US');
      expect(gamesRes.body.data.length).toBeGreaterThan(0);
      expect(laptopsRes.body.data.length).toBeGreaterThan(0);

      const gameId = gamesRes.body.data[0].id;
      const laptopConfigurationId = laptopsRes.body.data[0].id;

      const evalRes = await request(app).post('/api/evaluations/compatibility').send({
        gameId,
        laptopConfigurationId,
        resolution: '2560x1440',
        targetFps: 60,
        preference: 'balanced',
      });

      expect(evalRes.status).toBe(201);
      const data = evalRes.body.data;
      createdEvaluationIds.push(data.id);

      expect(data.compatibilityCategory).toBe('Meets recommended');
      expect(data.method).toBe('unavailable');
      expect(data.fpsEstimate.status).toBe('unavailable');
      expect(data.ruleVersion).toBeTruthy();
      expect(data.evidenceReferences.length).toBeGreaterThan(0);
      expect(data.evidenceReferences[0].source.name).toBe('DEVELOPMENT_SAMPLE_FIXTURES');

      const fetchRes = await request(app).get(`/api/evaluations/${data.id}`);
      expect(fetchRes.status).toBe(200);
      expect(fetchRes.body.data.id).toBe(data.id);
      expect(fetchRes.body.data.inputSnapshot.hardware.exactModelCode).toBe('SAMPLE-82Y90001US');
    });

    it('enforces ownership on authenticated evaluations while avoiding false positives on unverified custom specs', async () => {
      const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const ownerEmail = `eval_owner_${suffix}@example.com`;
      const otherEmail = `eval_other_${suffix}@example.com`;
      createdEmails.push(ownerEmail, otherEmail);

      const ownerAgent = request.agent(app);
      const ownerReg = await ownerAgent.post('/api/auth/register').send({
        displayName: 'Eval Owner',
        email: ownerEmail,
        password: 'StrongPassword123!',
      });
      expect(ownerReg.status).toBe(201);

      const gamesRes = await request(app).get('/api/games');
      const gameId = gamesRes.body.data[0].id;

      const evalRes = await ownerAgent
        .post('/api/evaluations/compatibility')
        .set('X-CSRF-Token', ownerReg.body.data.csrfToken)
        .send({
          gameId,
          customSpecs: {
            deviceClass: 'laptop',
            cpuLabel: 'Unknown Mobile CPU',
            gpuLabel: 'Unknown Mobile GPU',
            ramGb: 16,
            vramGb: 8,
            displayResolution: '1920x1080',
          },
          resolution: '1920x1080',
          targetFps: 60,
        });

      expect(evalRes.status).toBe(201);
      const evalId = evalRes.body.data.id;
      createdEvaluationIds.push(evalId);

      // Without catalog CPU core count, engine must return Insufficient data (no false positive)
      expect(evalRes.body.data.compatibilityCategory).toBe('Insufficient data');
      expect(evalRes.body.data.confidence).toBe('none');

      // Anonymous visitor cannot read private user evaluation
      const anonGet = await request(app).get(`/api/evaluations/${evalId}`);
      expect(anonGet.status).toBe(401);

      // Another user receives 403
      const otherAgent = request.agent(app);
      await otherAgent.post('/api/auth/register').send({
        displayName: 'Other User',
        email: otherEmail,
        password: 'StrongPassword123!',
      });
      const otherGet = await otherAgent.get(`/api/evaluations/${evalId}`);
      expect(otherGet.status).toBe(403);

      // Owner succeeds
      const ownerGet = await ownerAgent.get(`/api/evaluations/${evalId}`);
      expect(ownerGet.status).toBe(200);
      expect(ownerGet.body.data.id).toBe(evalId);
    });

    it('returns unavailable on zero-benchmark seed and supports direct/interpolated FPS hierarchy when verified fixtures exist', async () => {
      const gamesRes = await request(app).get('/api/games');
      const laptopsRes = await request(app).get('/api/hardware/laptops/search?q=SAMPLE-82Y90001US');
      const gameId = gamesRes.body.data[0].id;
      const laptop = laptopsRes.body.data[0];

      // Zero benchmarks seeded -> GET benchmarks returns 0, POST fps returns unavailable
      const emptyBenchRes = await request(app).get(`/api/games/${gameId}/benchmarks`);
      expect(emptyBenchRes.status).toBe(200);
      expect(emptyBenchRes.body.data.benchmarks).toHaveLength(0);

      const unavailableFps = await request(app).post('/api/evaluations/fps').send({
        gameId,
        laptopConfigurationId: laptop.id,
        resolution: '1920x1080',
        targetFps: 60,
        preset: 'High',
      });
      expect(unavailableFps.status).toBe(201);
      createdEvaluationIds.push(unavailableFps.body.data.id);
      expect(unavailableFps.body.data.method).toBe('unavailable');
      expect(unavailableFps.body.data.averageFps).toBeNull();

      // Temporarily seed two verified benchmarks for 1080p and 4K to test DB-backed direct & interpolation
      const src = await prisma.dataSource.findFirst();
      const b1080 = await prisma.gameBenchmark.create({
        data: {
          gameId,
          gpuId: laptop.gpu.id,
          cpuId: laptop.cpu.id,
          laptopConfigurationId: laptop.id,
          gameVersion: '1.2',
          resolution: '1920x1080',
          preset: 'High',
          upscaling: 'none',
          frameGeneration: false,
          averageFps: 86,
          low1PercentFps: 68,
          sampleCount: 4,
          observedAt: new Date(),
          verificationStatus: 'verified',
          sourceId: src.id,
        },
      });
      const b4k = await prisma.gameBenchmark.create({
        data: {
          gameId,
          gpuId: laptop.gpu.id,
          cpuId: laptop.cpu.id,
          laptopConfigurationId: laptop.id,
          gameVersion: '1.2',
          resolution: '3840x2160',
          preset: 'High',
          upscaling: 'none',
          frameGeneration: false,
          averageFps: 36,
          low1PercentFps: 29,
          sampleCount: 4,
          observedAt: new Date(),
          verificationStatus: 'verified',
          sourceId: src.id,
        },
      });

      try {
        const directRes = await request(app).post('/api/evaluations/fps').send({
          gameId,
          laptopConfigurationId: laptop.id,
          resolution: '1920x1080',
          targetFps: 60,
          preset: 'High',
        });
        expect(directRes.status).toBe(201);
        createdEvaluationIds.push(directRes.body.data.id);
        expect(directRes.body.data.method).toBe('direct_benchmark');
        expect(directRes.body.data.isMeasured).toBe(true);
        expect(directRes.body.data.low1PercentFps).toBe(68);
        expect(directRes.body.data.matrix.byResolution).toHaveLength(3);

        // 2560x1440 should cleanly interpolate from 1080p & 4K with null 1% low
        const interpPoint = directRes.body.data.matrix.byResolution.find(
          (r) => r.resolution === '2560x1440'
        );
        expect(interpPoint.method).toBe('interpolation');
        expect(interpPoint.low1PercentFps).toBeNull();
      } finally {
        await prisma.gameBenchmark.deleteMany({ where: { id: { in: [b1080.id, b4k.id] } } });
      }
    });

    it('recommends game settings, disables unsupported features on integrated GPU, and updates on interactive overrides', async () => {
      const gamesRes = await request(app).get('/api/games');
      const igpuLaptopRes = await request(app).get(
        '/api/hardware/laptops/search?q=SAMPLE-GA402XV-G14'
      );
      const rtxLaptopRes = await request(app).get(
        '/api/hardware/laptops/search?q=SAMPLE-82Y90001US'
      );
      const gameId = gamesRes.body.data[0].id;
      const igpuLaptop = igpuLaptopRes.body.data[0];
      const rtxLaptop = rtxLaptopRes.body.data[0];

      const catalogRes = await request(app).get(`/api/games/${gameId}/settings`);
      expect(catalogRes.status).toBe(200);
      expect(catalogRes.body.data.settingProfiles.length).toBeGreaterThanOrEqual(4);

      // Integrated 2GB Radeon 780M: DLSS, Frame Generation, and Ray Tracing must be excluded
      const igpuSettingsRes = await request(app)
        .post('/api/evaluations/settings')
        .send({
          gameId,
          laptopConfigurationId: igpuLaptop.id,
          resolution: '1920x1080',
          targetFps: 60,
          preference: 'performance',
          overrides: { ray_traced_reflections: 'On' },
        });
      expect(igpuSettingsRes.status).toBe(201);
      createdEvaluationIds.push(igpuSettingsRes.body.data.id);
      expect(igpuSettingsRes.body.data.isHeuristicBaseline).toBe(true);
      const rtRec = igpuSettingsRes.body.data.recommendations.find(
        (r) => r.settingKey === 'ray_traced_reflections'
      );
      expect(rtRec.recommendedValue).toBe('Off');
      expect(
        igpuSettingsRes.body.data.excludedUnsupportedTechnologies.length
      ).toBeGreaterThanOrEqual(2);

      // RTX 4060 Laptop with Frame Generation override notes rendered base FPS separately
      const rtxSettingsRes = await request(app)
        .post('/api/evaluations/settings')
        .send({
          gameId,
          laptopConfigurationId: rtxLaptop.id,
          resolution: '2560x1440',
          targetFps: 90,
          preference: 'balanced',
          overrides: { frame_generation: 'On' },
        });
      expect(rtxSettingsRes.status).toBe(201);
      createdEvaluationIds.push(rtxSettingsRes.body.data.id);
      const fgRec = rtxSettingsRes.body.data.recommendations.find(
        (r) => r.settingKey === 'frame_generation'
      );
      expect(fgRec.recommendedValue).toBe('On');
      expect(rtxSettingsRes.body.data.expectedFps.renderedBaseFpsNote).toMatch(
        /rendered base FPS/i
      );
    });

    it('returns catalog-scoped laptop overview and side-by-side comparison exposing TGP differences', async () => {
      const legion1Res = await request(app).get('/api/hardware/laptops/search?q=SAMPLE-82Y90001US');
      const legion2Res = await request(app).get('/api/hardware/laptops/search?q=SAMPLE-82Y90002US');
      const zephyrusRes = await request(app).get(
        '/api/hardware/laptops/search?q=SAMPLE-GA402XV-G14'
      );

      const legion1 = legion1Res.body.data[0];
      const legion2 = legion2Res.body.data[0];
      const zephyrus = zephyrusRes.body.data[0];

      const ovRes = await request(app).get(
        `/api/evaluations/laptop/${legion1.id}/overview?targetFps=60`
      );
      expect(ovRes.status).toBe(200);
      expect(ovRes.body.data.laptop.exactModelCode).toBe('SAMPLE-82Y90001US');
      expect(ovRes.body.data.summary.evaluatedCount).toBe(0); // 0 benchmarks -> excluded cleanly
      expect(ovRes.body.data.summary.unknownCount).toBeGreaterThanOrEqual(1);
      expect(ovRes.body.data.summary.playablePercentage).toBeNull();
      expect(ovRes.body.data.summary.displayRatio).toBe('0 of 0 evaluated games');

      const cmpRes = await request(app).get(
        `/api/evaluations/laptops/compare?ids=${legion1.id},${legion2.id},${zephyrus.id}&targetFps=60`
      );
      expect(cmpRes.status).toBe(200);
      expect(cmpRes.body.data.comparedCount).toBe(3);
      expect(cmpRes.body.data.hardwareMatrix[0].gpuTgpW).toBe(140);
      expect(cmpRes.body.data.hardwareMatrix[1].gpuTgpW).toBe(115);
      expect(cmpRes.body.data.hardwareMatrix[2].gpuTgpW).toBeNull();
      expect(cmpRes.body.data.noMagicScoreDisclosure).toMatch(/No synthetic overall/i);
    });
  }
);
