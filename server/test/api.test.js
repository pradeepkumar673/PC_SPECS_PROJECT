import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { createApp } from '../src/app.js';
import { redactSensitive } from '../src/utils/logger.js';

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
  JWT_SECRET: 'step-04-supertest-jwt-secret-key-at-least-32-chars',
};

describe('Step 04 API validation, CORS, rate limit, OpenAPI & log redaction', () => {
  const app = createApp({
    envSource: TEST_ENV,
    prisma: {},
    rateLimitOptions: { windowMs: 60_000, max: 3, enabled: true },
  });

  it('serves OpenAPI specification matching mounted API paths', async () => {
    const res = await request(app).get('/api/docs/openapi.json');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.1.0');

    const expectedPaths = [
      '/health',
      '/coverage',
      '/docs/openapi.json',
      '/games',
      '/games/{slug}',
      '/games/{id}/requirements',
      '/hardware/laptops/search',
      '/hardware/laptops/{id}',
      '/hardware/cpus/search',
      '/hardware/gpus/search',
      '/auth/register',
      '/auth/login',
      '/auth/logout',
      '/auth/me',
      '/profiles/hardware',
      '/profiles/hardware/{id}',
    ];

    for (const p of expectedPaths) {
      expect(res.body.paths[p], `Missing OpenAPI path ${p}`).toBeDefined();
    }
  });

  it('enforces strict CORS allowlist', async () => {
    const allowedRes = await request(app).get('/api/health').set('Origin', 'http://localhost:5173');
    expect(allowedRes.status).toBe(200);
    expect(allowedRes.headers['access-control-allow-origin']).toBe('http://localhost:5173');

    const blockedRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil-origin.example');
    expect(blockedRes.status).toBe(403);
    expect(blockedRes.body.error.code).toBe('FORBIDDEN');
  });

  it('rejects invalid pagination, sort allowlists, deviceClass, and slug params', async () => {
    const badLimit = await request(app).get('/api/games?limit=999');
    expect(badLimit.status).toBe(400);
    expect(badLimit.body.error.code).toBe('VALIDATION_ERROR');

    const badSort = await request(app).get('/api/games?sort=sql_injection');
    expect(badSort.status).toBe(400);

    const badSlug = await request(app).get('/api/games/invalid%20slug!');
    expect(badSlug.status).toBe(400);

    const badGpuClass = await request(app).get('/api/hardware/gpus/search?deviceClass=console');
    expect(badGpuClass.status).toBe(400);
  });

  it('enforces login rate limiting after configured attempts', async () => {
    const limitedApp = createApp({
      envSource: TEST_ENV,
      prisma: {
        user: { findUnique: async () => null },
      },
      rateLimitOptions: { windowMs: 60_000, max: 2, enabled: true },
    });

    await request(limitedApp)
      .post('/api/auth/login')
      .send({ email: 'missing@example.com', password: 'wrongpassword' });
    await request(limitedApp)
      .post('/api/auth/login')
      .send({ email: 'missing@example.com', password: 'wrongpassword' });

    const third = await request(limitedApp)
      .post('/api/auth/login')
      .send({ email: 'missing@example.com', password: 'wrongpassword' });
    expect(third.status).toBe(429);
    expect(third.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
  });

  it('redacts sensitive fields in structured logger output', () => {
    const sanitized = redactSensitive({
      email: 'user@example.com',
      password: 'plain-password',
      passwordHash: '$2b$12$hash',
      jwt_secret: 'my-secret',
      token: 'abc.def.ghi',
      nested: { cookie: 'gip_token=123' },
    });

    expect(sanitized.email).toBe('user@example.com');
    expect(sanitized.password).toBe('[REDACTED]');
    expect(sanitized.passwordHash).toBe('[REDACTED]');
    expect(sanitized.jwt_secret).toBe('[REDACTED]');
    expect(sanitized.token).toBe('[REDACTED]');
    expect(sanitized.nested.cookie).toBe('[REDACTED]');
  });
});

describe.runIf(hasConfiguredDbUrl)(
  'Step 04 PostgreSQL-backed REST APIs, Auth Cookies, CSRF & Ownership',
  () => {
    let prisma;
    let app;
    let secureApp;
    const testRunId = Date.now();
    const userAEmail = `step04_user_a_${testRunId}@example.com`;
    const userBEmail = `step04_user_b_${testRunId}@example.com`;

    beforeAll(async () => {
      prisma = new PrismaClient();
      await prisma.$connect();

      app = createApp({
        envSource: TEST_ENV,
        prisma,
        rateLimitOptions: { enabled: false },
      });

      secureApp = createApp({
        envSource: { ...TEST_ENV, COOKIE_SECURE: 'true' },
        prisma,
        rateLimitOptions: { enabled: false },
      });
    });

    afterAll(async () => {
      if (prisma) {
        await prisma.user.deleteMany({
          where: { email: { in: [userAEmail, userBEmail] } },
        });
        await prisma.$disconnect();
      }
    });

    it('returns disclosed database coverage counts and provenance', async () => {
      const res = await request(app).get('/api/coverage');
      expect(res.status).toBe(200);
      expect(res.body.data.counts.games).toBeGreaterThanOrEqual(1);
      expect(res.body.data.counts.laptopConfigurations).toBeGreaterThanOrEqual(2);
      expect(res.body.data.counts.cpus).toBeGreaterThanOrEqual(2);
      expect(res.body.data.counts.gpus).toBeGreaterThanOrEqual(3);
      expect(res.body.data.counts.benchmarks).toBe(0);
      expect(Array.isArray(res.body.data.sources)).toBe(true);
    });

    it('lists games, fetches game detail by slug, and returns requirements with provenance', async () => {
      const listRes = await request(app).get('/api/games?search=Sample&page=1&limit=10');
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.length).toBeGreaterThanOrEqual(1);
      const sampleGame = listRes.body.data.find((g) => g.slug === 'sample-action-rpg-dev-fixture');
      expect(sampleGame).toBeDefined();
      expect(sampleGame.hasRequirements).toBe(true);

      const detailRes = await request(app).get(`/api/games/${sampleGame.slug}`);
      expect(detailRes.status).toBe(200);
      expect(detailRes.body.data.title).toBe(sampleGame.title);
      expect(detailRes.body.data.source.name).toBe('DEVELOPMENT_SAMPLE_FIXTURES');

      const reqsRes = await request(app).get(`/api/games/${sampleGame.id}/requirements`);
      expect(reqsRes.status).toBe(200);
      expect(reqsRes.body.data.requirements).toHaveLength(2);
      expect(reqsRes.body.data.notice).toContain('not measured FPS benchmarks');

      const missingRes = await request(app).get('/api/games/non-existent-game-slug');
      expect(missingRes.status).toBe(404);
    });

    it('searches laptops, CPUs, and GPUs while keeping GPU deviceClass distinct', async () => {
      const laptopsRes = await request(app).get('/api/hardware/laptops/search?q=SAMPLE-82Y90001US');
      expect(laptopsRes.status).toBe(200);
      expect(laptopsRes.body.data).toHaveLength(1);
      const laptopId = laptopsRes.body.data[0].id;

      const laptopDetailRes = await request(app).get(`/api/hardware/laptops/${laptopId}`);
      expect(laptopDetailRes.status).toBe(200);
      expect(laptopDetailRes.body.data.exactModelCode).toBe('SAMPLE-82Y90001US');
      expect(laptopDetailRes.body.data.gpu.deviceClass).toBe('laptop');

      const cpusRes = await request(app).get('/api/hardware/cpus/search?q=Ryzen');
      expect(cpusRes.status).toBe(200);
      expect(cpusRes.body.data.length).toBeGreaterThanOrEqual(1);

      const desktopGpusRes = await request(app).get(
        '/api/hardware/gpus/search?q=4060&deviceClass=desktop'
      );
      expect(desktopGpusRes.status).toBe(200);
      expect(desktopGpusRes.body.data.every((g) => g.deviceClass === 'desktop')).toBe(true);
    });

    it('registers, logs in/out, sets httpOnly+SameSite cookies, blocks admin self-assign, CSRF, and cross-user profile access', async () => {
      // 1. Unauthenticated /me and /profiles blocked
      expect((await request(app).get('/api/auth/me')).status).toBe(401);
      expect((await request(app).get('/api/profiles/hardware')).status).toBe(401);

      // 2. Register User A (attempting client-supplied role: 'admin' must be ignored)
      const agentA = request.agent(app);
      const regA = await agentA.post('/api/auth/register').send({
        displayName: 'User A',
        email: userAEmail,
        password: 'StrongPassword123!',
        role: 'admin',
      });
      expect(regA.status).toBe(201);
      expect(regA.body.data.user.role).toBe('user');
      expect(regA.body.data.user.passwordHash).toBeUndefined();
      const setCookies = regA.headers['set-cookie'] || [];
      const authCookieHeader = setCookies.find((c) => c.startsWith('gip_token='));
      expect(authCookieHeader).toContain('HttpOnly');
      expect(authCookieHeader).toContain('SameSite=Lax');

      // Duplicate registration returns 409
      const dupReg = await request(app).post('/api/auth/register').send({
        displayName: 'Duplicate A',
        email: userAEmail,
        password: 'StrongPassword123!',
      });
      expect(dupReg.status).toBe(409);

      // Secure cookie flag check when COOKIE_SECURE=true
      const secureLogin = await request(secureApp).post('/api/auth/login').send({
        email: userAEmail,
        password: 'StrongPassword123!',
      });
      expect(secureLogin.status).toBe(200);
      const secureAuthCookie = (secureLogin.headers['set-cookie'] || []).find((c) =>
        c.startsWith('gip_token=')
      );
      expect(secureAuthCookie).toContain('Secure');
      expect(secureAuthCookie).toContain('HttpOnly');

      // 3. Invalid credentials fail with 401
      const badLogin = await request(app).post('/api/auth/login').send({
        email: userAEmail,
        password: 'WrongPassword!',
      });
      expect(badLogin.status).toBe(401);

      // 4. /api/auth/me returns authenticated User A
      const meA = await agentA.get('/api/auth/me');
      expect(meA.status).toBe(200);
      expect(meA.body.data.user.email).toBe(userAEmail);
      const csrfA = meA.body.data.csrfToken;

      // 5. State-changing request without CSRF header is blocked
      const noCsrfCreate = await agentA.post('/api/profiles/hardware').send({
        name: 'Blocked Without CSRF',
        customSpecsJson: { ramGb: 16 },
      });
      expect(noCsrfCreate.status).toBe(403);

      // 6. Create, list, and update profile for User A with CSRF header
      const laptopSearch = await request(app).get(
        '/api/hardware/laptops/search?q=SAMPLE-82Y90001US'
      );
      const sampleLaptopId = laptopSearch.body.data[0].id;

      const createA = await agentA.post('/api/profiles/hardware').set('X-CSRF-Token', csrfA).send({
        name: 'My Legion Profile',
        laptopConfigurationId: sampleLaptopId,
        userId: 'spoofed-other-user-id',
      });
      expect(createA.status).toBe(201);
      expect(createA.body.data.userId).toBe(meA.body.data.user.id);
      const profileAId = createA.body.data.id;

      const listA = await agentA.get('/api/profiles/hardware');
      expect(listA.status).toBe(200);
      expect(listA.body.data.some((p) => p.id === profileAId)).toBe(true);

      const patchA = await agentA
        .patch(`/api/profiles/hardware/${profileAId}`)
        .set('X-CSRF-Token', csrfA)
        .send({ name: 'Renamed Legion Profile' });
      expect(patchA.status).toBe(200);
      expect(patchA.body.data.name).toBe('Renamed Legion Profile');

      // 7. Register User B and verify cross-user profile access is blocked (403)
      const agentB = request.agent(app);
      const regB = await agentB.post('/api/auth/register').send({
        displayName: 'User B',
        email: userBEmail,
        password: 'StrongPassword123!',
      });
      expect(regB.status).toBe(201);
      const csrfB = regB.body.data.csrfToken;

      const crossPatch = await agentB
        .patch(`/api/profiles/hardware/${profileAId}`)
        .set('X-CSRF-Token', csrfB)
        .send({ name: 'Hijacked' });
      expect(crossPatch.status).toBe(403);

      const crossDelete = await agentB
        .delete(`/api/profiles/hardware/${profileAId}`)
        .set('X-CSRF-Token', csrfB);
      expect(crossDelete.status).toBe(403);

      // 8. Owner deletes profile and logs out
      const deleteA = await agentA
        .delete(`/api/profiles/hardware/${profileAId}`)
        .set('X-CSRF-Token', csrfA);
      expect(deleteA.status).toBe(204);

      const logoutA = await agentA.post('/api/auth/logout').set('X-CSRF-Token', csrfA);
      expect(logoutA.status).toBe(200);

      const afterLogoutMe = await agentA.get('/api/auth/me');
      expect(afterLogoutMe.status).toBe(401);
    });
  }
);
