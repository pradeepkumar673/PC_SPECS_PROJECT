import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createLogger, redactSensitive } from '../src/utils/logger.js';
import { createSteamStoreAdapter } from '../src/integrations/steamStoreAdapter.js';
import { runSecurityScan } from '../src/scripts/securityScan.js';

const TEST_ENV = {
  NODE_ENV: 'test',
  CLIENT_ORIGIN: 'http://localhost:5173',
  DATABASE_URL:
    'postgresql://postgres:postgres@localhost:5432/gaming_intelligence_dev?schema=public',
  JWT_SECRET: 'step13-test-jwt-secret-key-minimum-32-chars',
};

const fakePrisma = {
  user: { findUnique: async () => null },
  $queryRaw: async () => [{ '?column?': 1 }],
};

describe('Step 13 Security Hardening, Redaction & Safe Integration Degradation', () => {
  it('sets strict Helmet headers and rejects oversized JSON bodies (>100kb)', async () => {
    const app = createApp({
      envSource: TEST_ENV,
      prisma: fakePrisma,
      rateLimitOptions: { enabled: false },
    });

    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(200);
    expect(healthRes.headers['x-content-type-options']).toBe('nosniff');
    expect(healthRes.headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(healthRes.headers['content-security-policy']).toContain("default-src 'none'");
    expect(healthRes.headers['x-powered-by']).toBeUndefined();

    const oversizedPayload = { notes: 'a'.repeat(120 * 1024) };
    const largeRes = await request(app).post('/api/auth/login').send(oversizedPayload);
    expect(largeRes.status).toBe(413);
  });

  it('blocks disallowed CORS origins, bad CSRF Referer headers, and weak passwords', async () => {
    const app = createApp({
      envSource: TEST_ENV,
      prisma: fakePrisma,
      rateLimitOptions: { enabled: false },
    });

    const badCors = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil-attacker.invalid');
    expect(badCors.status).toBe(403);

    const badOriginMutation = await request(app)
      .post('/api/auth/login')
      .set('Origin', 'https://evil-attacker.invalid')
      .send({ email: 'a@b.com', password: 'StrongPassword123' });
    expect(badOriginMutation.status).toBe(403);

    const badRefererCsrf = await request(app)
      .post('/api/profiles')
      .set('Cookie', ['gip_token=fake.jwt.token', 'gip_csrf=abc'])
      .set('Referer', 'https://evil-attacker.invalid/phish')
      .set('X-CSRF-Token', 'abc')
      .send({ name: 'Rig' });
    expect(badRefererCsrf.status).toBe(403);

    const weakPwd = await request(app).post('/api/auth/register').send({
      displayName: 'Test Player',
      email: 'weak@example.com',
      password: 'onlyletterslong',
    });
    expect(weakPwd.status).toBe(400);
  });

  it('enforces auth rate limits with 429 and distinct non-leaking errors', async () => {
    const app = createApp({
      envSource: TEST_ENV,
      prisma: fakePrisma,
      rateLimitOptions: { enabled: true, windowMs: 60_000, max: 2, generalMax: 50 },
    });

    await request(app).post('/api/auth/login').send({ email: 'u@example.com', password: 'Bad' });
    await request(app).post('/api/auth/login').send({ email: 'u@example.com', password: 'Bad' });
    const limited = await request(app)
      .post('/api/auth/login')
      .send({ email: 'u@example.com', password: 'Bad' });
    expect(limited.status).toBe(429);
    expect(limited.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
  });

  it('redacts credentials, tokens, emails, connection strings, and newline log injection', () => {
    const cleaned = redactSensitive({
      password: 'my-secret-password',
      csrfToken: 'csrf-123',
      email: 'player@example.com',
      uri: 'postgresql://postgres:supersecret99@db.example.internal:5432/gip',
      header: 'Bearer eyJhbGciOiJIUzI1NiJ9.payload.sig',
      injected: 'line1\r\nFAKE_LOG_ENTRY',
    });

    expect(cleaned.password).toBe('[REDACTED]');
    expect(cleaned.csrfToken).toBe('[REDACTED]');
    expect(cleaned.email).toBe('[REDACTED]');
    expect(cleaned.uri).toBe('postgresql://postgres:[REDACTED]@db.example.internal:5432/gip');
    expect(cleaned.header).toBe('Bearer [REDACTED]');
    expect(cleaned.injected).toBe('line1 FAKE_LOG_ENTRY');

    const logs = [];
    const spy = vi.spyOn(console, 'info').mockImplementation((msg) => logs.push(msg));
    try {
      const logger = createLogger({ level: 'info' });
      logger.info('audit_check', { token: 'secret-token-value' });
      expect(logs[0]).not.toContain('secret-token-value');
      expect(logs[0]).toContain('[REDACTED]');
    } finally {
      spy.mockRestore();
    }
  });

  it('allows disabling external Steam integration cleanly and passes static secret scan', async () => {
    const fetchSpy = vi.fn();
    const steamAdapter = createSteamStoreAdapter({
      httpClient: { requestJson: fetchSpy },
      enabled: false,
    });
    const result = await steamAdapter.fetchGameByAppId('730');
    expect(result.status).toBe('disabled');
    expect(result.data).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();

    const scanReport = runSecurityScan();
    expect(scanReport.scannedFiles).toBeGreaterThan(20);
    expect(scanReport.findings).toEqual([]);
  });
});
