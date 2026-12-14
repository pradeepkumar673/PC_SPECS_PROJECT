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
  JWT_SECRET: 'step-12-supertest-jwt-secret-key-at-least-32-chars',
};

describe('Step 12 Community Benchmark Validation, RBAC & OpenAPI', () => {
  const app = createApp({
    envSource: TEST_ENV,
    prisma: {},
    rateLimitOptions: { enabled: false },
  });

  it('documents community and admin moderation paths in OpenAPI', async () => {
    const res = await request(app).get('/api/docs/openapi.json');
    expect(res.status).toBe(200);
    expect(res.body.paths['/benchmarks/community']).toBeDefined();
    expect(res.body.paths['/benchmarks/reports']).toBeDefined();
    expect(res.body.paths['/benchmarks/reports/mine']).toBeDefined();
    expect(res.body.paths['/benchmarks/reports/{id}/flag']).toBeDefined();
    expect(res.body.paths['/admin/benchmarks/reports']).toBeDefined();
    expect(res.body.paths['/admin/benchmarks/reports/{id}/moderate']).toBeDefined();
  });

  it('rejects unauthenticated report submissions and admin queue access', async () => {
    const submitRes = await request(app).post('/api/benchmarks/reports').send({});
    expect(submitRes.status).toBe(401);

    const mineRes = await request(app).get('/api/benchmarks/reports/mine');
    expect(mineRes.status).toBe(401);

    const adminRes = await request(app).get('/api/admin/benchmarks/reports');
    expect(adminRes.status).toBe(401);
  });
});

describe.runIf(hasConfiguredDbUrl)(
  'Step 12 Live Community Submission, Duplicate Flagging, Pending Isolation & Audited Moderation',
  () => {
    const prisma = new PrismaClient();
    const app = createApp({
      envSource: TEST_ENV,
      prisma,
      rateLimitOptions: { enabled: false },
    });

    const createdEmails = [];
    const createdBenchmarkIds = [];
    const createdEvalIds = [];
    const createdAuditLogIds = [];

    beforeAll(async () => {
      await prisma.$connect();
    });

    afterAll(async () => {
      if (createdEvalIds.length > 0) {
        await prisma.compatibilityEvaluation.deleteMany({
          where: { id: { in: createdEvalIds } },
        });
      }
      if (createdBenchmarkIds.length > 0) {
        await prisma.sourceRecord.deleteMany({
          where: { entityType: 'GameBenchmark', entityId: { in: createdBenchmarkIds } },
        });
        await prisma.gameBenchmark.deleteMany({
          where: { id: { in: createdBenchmarkIds } },
        });
      }
      if (createdAuditLogIds.length > 0) {
        await prisma.importAuditLog.deleteMany({
          where: { id: { in: createdAuditLogIds } },
        });
      }
      if (createdEmails.length > 0) {
        await prisma.user.deleteMany({
          where: { email: { in: createdEmails } },
        });
      }
      await prisma.$disconnect();
    });

    it('isolates pending submissions from public FPS, detects duplicates/outliers, blocks non-admin moderation, and audits approval', async () => {
      const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const contributorEmail = `contrib_${suffix}@example.com`;
      const adminEmail = `modadmin_${suffix}@example.com`;
      createdEmails.push(contributorEmail, adminEmail);

      // Register standard contributor user
      const userAgent = request.agent(app);
      const userReg = await userAgent.post('/api/auth/register').send({
        displayName: 'Bench Contributor',
        email: contributorEmail,
        password: 'StrongPassword123!',
      });
      expect(userReg.status).toBe(201);
      const userCsrf = userReg.body.data.csrfToken;

      // Register second user and elevate to admin directly in DB for test setup
      const adminAgent = request.agent(app);
      const adminReg = await adminAgent.post('/api/auth/register').send({
        displayName: 'Bench Admin',
        email: adminEmail,
        password: 'StrongPassword123!',
      });
      expect(adminReg.status).toBe(201);
      const adminCsrf = adminReg.body.data.csrfToken;
      await prisma.user.update({
        where: { email: adminEmail },
        data: { role: 'admin' },
      });

      const gamesRes = await request(app).get('/api/games');
      const laptopsRes = await request(app).get('/api/hardware/laptops/search?q=SAMPLE-82Y90001US');
      const gameId = gamesRes.body.data[0].id;
      const laptop = laptopsRes.body.data[0];

      // 1. Reject malformed / extreme / javascript URL / invalid 1% low payloads
      const badFpsRes = await userAgent
        .post('/api/benchmarks/reports')
        .set('X-CSRF-Token', userCsrf)
        .send({
          gameId,
          cpuId: laptop.cpu.id,
          gpuId: laptop.gpu.id,
          deviceClass: 'laptop',
          ramGb: 16,
          resolution: '1920x1080',
          preset: 'High',
          upscaling: 'none',
          frameGeneration: false,
          gameVersion: '1.0',
          averageFps: 1500,
          low1PercentFps: 50,
          proofUrl: 'javascript:alert(1)',
          isOwnTestConfirmed: true,
          checklist: {
            overlayVerified: true,
            powerModeDisclosed: true,
            noSyntheticScaling: true,
          },
        });
      expect(badFpsRes.status).toBe(400);

      // 2. Submit valid benchmark -> enters pending moderation
      const validPayload = {
        gameId,
        cpuId: laptop.cpu.id,
        gpuId: laptop.gpu.id,
        laptopConfigurationId: laptop.id,
        deviceClass: 'laptop',
        ramGb: 16,
        gpuTgpW: 140,
        resolution: '1920x1080',
        preset: 'High',
        upscaling: 'none',
        frameGeneration: false,
        gameVersion: '1.0-community',
        averageFps: 78.5,
        low1PercentFps: 61.2,
        proofUrl: 'https://example.invalid/benchmark-screenshot',
        notes: 'Balanced thermal mode, 24C room.',
        isOwnTestConfirmed: true,
        checklist: {
          overlayVerified: true,
          powerModeDisclosed: true,
          noSyntheticScaling: true,
        },
      };

      const submit1 = await userAgent
        .post('/api/benchmarks/reports')
        .set('X-CSRF-Token', userCsrf)
        .send(validPayload);
      expect(submit1.status).toBe(201);
      expect(submit1.body.data.moderationStatus).toBe('pending');
      expect(submit1.body.data.duplicateFlag).toBe(false);
      const report1Id = submit1.body.data.id;

      // 3. Submit duplicate -> flagged automatically!
      const submit2 = await userAgent
        .post('/api/benchmarks/reports')
        .set('X-CSRF-Token', userCsrf)
        .send(validPayload);
      expect(submit2.status).toBe(201);
      expect(submit2.body.data.duplicateFlag).toBe(true);
      expect(submit2.body.data.suspiciousFlags.length).toBeGreaterThanOrEqual(1);
      const report2Id = submit2.body.data.id;

      // 4. CRITICAL: Pending report must NEVER influence public FPS evaluation!
      const fpsWhilePending = await request(app).post('/api/evaluations/fps').send({
        gameId,
        laptopConfigurationId: laptop.id,
        resolution: '1920x1080',
        targetFps: 60,
        preset: 'High',
      });
      expect(fpsWhilePending.status).toBe(201);
      createdEvalIds.push(fpsWhilePending.body.data.id);
      expect(fpsWhilePending.body.data.method).toBe('unavailable');

      // 5. Non-admin user cannot access moderation endpoints (403 Forbidden)
      const nonAdminQueue = await userAgent.get('/api/admin/benchmarks/reports');
      expect(nonAdminQueue.status).toBe(403);
      const nonAdminMod = await userAgent
        .post(`/api/admin/benchmarks/reports/${report1Id}/moderate`)
        .set('X-CSRF-Token', userCsrf)
        .send({ action: 'approve', reason: 'Attempt escalation' });
      expect(nonAdminMod.status).toBe(403);

      // 6. Admin rejects duplicate report2 & approves report1 with audit logs
      const rejectRes = await adminAgent
        .post(`/api/admin/benchmarks/reports/${report2Id}/moderate`)
        .set('X-CSRF-Token', adminCsrf)
        .send({ action: 'reject', reason: 'Duplicate submission of report ' + report1Id });
      expect(rejectRes.status).toBe(200);
      expect(rejectRes.body.data.report.moderationStatus).toBe('rejected');
      expect(rejectRes.body.data.createdBenchmark).toBeNull();
      createdAuditLogIds.push(rejectRes.body.data.auditLog.id);

      const approveRes = await adminAgent
        .post(`/api/admin/benchmarks/reports/${report1Id}/moderate`)
        .set('X-CSRF-Token', adminCsrf)
        .send({ action: 'approve', reason: 'Verified overlay logs and matching GPU TGP.' });
      expect(approveRes.status).toBe(200);
      expect(approveRes.body.data.report.moderationStatus).toBe('approved');
      expect(approveRes.body.data.createdBenchmark.verificationStatus).toBe('verified');
      createdBenchmarkIds.push(approveRes.body.data.createdBenchmark.id);
      createdAuditLogIds.push(approveRes.body.data.auditLog.id);

      // 7. Approved benchmark now powers public FPS result & appears in user's history & audit queue
      const fpsAfterApprove = await request(app).post('/api/evaluations/fps').send({
        gameId,
        laptopConfigurationId: laptop.id,
        resolution: '1920x1080',
        targetFps: 60,
        preset: 'High',
      });
      expect(fpsAfterApprove.status).toBe(201);
      createdEvalIds.push(fpsAfterApprove.body.data.id);
      expect(fpsAfterApprove.body.data.method).toBe('direct_benchmark');
      expect(fpsAfterApprove.body.data.averageFps).toBe(78.5);
      expect(fpsAfterApprove.body.data.sourceReferences[0].source.name).toBe(
        'COMMUNITY_SUBMISSIONS'
      );

      const mineRes = await userAgent.get('/api/benchmarks/reports/mine');
      expect(mineRes.status).toBe(200);
      expect(
        mineRes.body.data.some((r) => r.id === report1Id && r.moderationStatus === 'approved')
      ).toBe(true);
    });
  }
);
