import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { checkEnv } from '../src/config/env.js';

describe('Environment startup check', () => {
  it('reports missing environment variables without exposing secrets', () => {
    const result = checkEnv({
      NODE_ENV: 'development',
      PORT: '5000',
    });

    expect(result.ready).toBe(false);
    expect(result.configured).toEqual(['NODE_ENV', 'PORT']);
    expect(result.missing).toEqual(['CLIENT_ORIGIN', 'DATABASE_URL', 'JWT_SECRET']);
  });

  it('treats placeholder secrets as missing', () => {
    const result = checkEnv({
      NODE_ENV: 'development',
      PORT: '5000',
      CLIENT_ORIGIN: 'http://localhost:5173',
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/db',
      JWT_SECRET: 'replace-with-a-secure-random-string',
    });

    expect(result.ready).toBe(false);
    expect(result.missing).toContain('JWT_SECRET');
  });

  it('marks ready when all expected variables are configured', () => {
    const result = checkEnv({
      NODE_ENV: 'production',
      PORT: '8080',
      CLIENT_ORIGIN: 'https://example.com',
      DATABASE_URL: 'postgresql://user:pass@db.example.com:5432/app',
      JWT_SECRET: 'super-secret-production-key-value-32chars',
    });

    expect(result.ready).toBe(true);
    expect(result.missing).toEqual([]);
    expect(result.runtime).toEqual({
      nodeEnv: 'production',
      port: 8080,
      clientOrigin: 'https://example.com',
    });
  });
});

describe('GET /api/health', () => {
  it('returns 200 OK with service status and never leaks secrets', async () => {
    const fakeSecret = 'ultra-secret-jwt-value-should-never-appear';
    const fakeDbUrl = 'postgresql://secretuser:secretpass@localhost:5432/mydb';

    const app = createApp({
      envSource: {
        NODE_ENV: 'test',
        PORT: '5000',
        CLIENT_ORIGIN: 'http://localhost:5173',
        DATABASE_URL: fakeDbUrl,
        JWT_SECRET: fakeSecret,
      },
    });

    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
    expect(response.body.service).toBe('gaming-intelligence-api');
    expect(response.body.environment).toBe('test');
    expect(response.body.env.ready).toBe(true);
    expect(response.body.env.missing).toEqual([]);

    const serialized = JSON.stringify(response.body);
    expect(serialized).not.toContain(fakeSecret);
    expect(serialized).not.toContain(fakeDbUrl);
  });

  it('returns 404 JSON envelope for unknown routes', async () => {
    const app = createApp({ envSource: { NODE_ENV: 'test' } });
    const response = await request(app).get('/api/unknown-route');

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });
});
