import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { getCookieConfig, parseAllowedOrigins } from '../src/config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');

describe('Step 14 Production Deployment Configuration, Readiness & Cross-Origin Security', () => {
  it('filters wildcard origins and derives cross-origin HTTPS cookie flags cleanly', () => {
    expect(parseAllowedOrigins('https://gip.vercel.app, *, https://custom.example.com')).toEqual([
      'https://gip.vercel.app',
      'https://custom.example.com',
    ]);

    const autoCrossOrigin = getCookieConfig({
      NODE_ENV: 'production',
      CLIENT_ORIGIN: 'https://gip.vercel.app',
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/prod',
      JWT_SECRET: 'prod-secret-minimum-32-characters-long',
    });
    expect(autoCrossOrigin.secure).toBe(true);
    expect(autoCrossOrigin.sameSite).toBe('none');

    const explicitNoneEnforcesSecure = getCookieConfig({
      NODE_ENV: 'development',
      COOKIE_SECURE: 'false',
      COOKIE_SAME_SITE: 'none',
    });
    expect(explicitNoneEnforcesSecure.sameSite).toBe('none');
    expect(explicitNoneEnforcesSecure.secure).toBe(true);
  });

  it('reports /api/health/ready 200 when DB is reachable and 503 when degraded', async () => {
    const prodEnv = {
      NODE_ENV: 'production',
      PORT: '5000',
      CLIENT_ORIGIN: 'https://gip.vercel.app',
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/prod',
      JWT_SECRET: 'prod-secret-minimum-32-characters-long',
    };

    const readyApp = createApp({
      envSource: prodEnv,
      prisma: { $queryRaw: async () => [{ '?column?': 1 }] },
      rateLimitOptions: { enabled: false },
    });
    const okRes = await request(readyApp).get('/api/health/ready');
    expect(okRes.status).toBe(200);
    expect(okRes.body.status).toBe('ready');
    expect(okRes.body.database.status).toBe('ok');
    expect(typeof okRes.body.database.latencyMs).toBe('number');
    expect(okRes.headers['x-request-id']).toBeTruthy();

    const downApp = createApp({
      envSource: prodEnv,
      prisma: {
        $queryRaw: async () => {
          throw new Error('ECONNREFUSED');
        },
      },
      rateLimitOptions: { enabled: false },
    });
    const downRes = await request(downApp).get('/api/health/ready');
    expect(downRes.status).toBe(503);
    expect(downRes.body.status).toBe('degraded');
    expect(downRes.body.database.status).toBe('unavailable');
  });

  it('propagates safe X-Request-Id on unhandled errors without exposing internal traces', async () => {
    const app = createApp({
      envSource: {
        NODE_ENV: 'production',
        CLIENT_ORIGIN: 'https://gip.vercel.app',
        DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/prod',
        JWT_SECRET: 'prod-secret-minimum-32-characters-long',
      },
      prisma: {
        game: {
          findMany: async () => {
            throw new Error('Sensitive internal DB failure details');
          },
          count: async () => 0,
        },
      },
      rateLimitOptions: { enabled: false },
    });

    const res = await request(app).get('/api/games').set('X-Request-Id', 'req-trace-step14');
    expect(res.status).toBe(500);
    expect(res.headers['x-request-id']).toBe('req-trace-step14');
    expect(res.body.error.requestId).toBe('req-trace-step14');
    expect(res.body.error.message).toBe('An unexpected server error occurred.');
    expect(JSON.stringify(res.body)).not.toContain('Sensitive internal DB failure details');
  });

  it('includes Render/Vercel manifests and disables client production source maps', () => {
    expect(fs.existsSync(path.join(ROOT_DIR, 'render.yaml'))).toBe(true);
    expect(fs.existsSync(path.join(ROOT_DIR, 'client/vercel.json'))).toBe(true);
    expect(fs.existsSync(path.join(ROOT_DIR, 'docs/DEPLOYMENT.md'))).toBe(true);

    const distAssets = path.join(ROOT_DIR, 'client/dist/assets');
    if (fs.existsSync(distAssets)) {
      const files = fs.readdirSync(distAssets);
      const sourceMaps = files.filter((name) => name.endsWith('.map'));
      expect(sourceMaps).toEqual([]);
    }
  });
});
