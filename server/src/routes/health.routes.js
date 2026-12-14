import { Router } from 'express';
import { checkEnv } from '../config/env.js';

export function createHealthRouter({
  envSource = process.env,
  prisma = null,
  version = '0.1.0',
} = {}) {
  const router = Router();

  router.get('/', (_req, res) => {
    const envCheck = checkEnv(envSource);

    res.status(200).json({
      status: 'ok',
      service: 'gaming-intelligence-api',
      version,
      environment: envCheck.runtime.nodeEnv,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Number(process.uptime().toFixed(2)),
      env: {
        ready: envCheck.ready,
        missing: envCheck.missing,
        configured: envCheck.configured,
      },
    });
  });

  router.get('/ready', async (_req, res) => {
    const envCheck = checkEnv(envSource);
    let dbStatus = 'unconfigured';
    let dbLatencyMs = null;

    if (prisma && typeof prisma.$queryRaw === 'function') {
      const started = Date.now();
      try {
        await prisma.$queryRaw`SELECT 1`;
        dbStatus = 'ok';
        dbLatencyMs = Date.now() - started;
      } catch {
        dbStatus = 'unavailable';
        dbLatencyMs = Date.now() - started;
      }
    }

    const ready = envCheck.ready && dbStatus === 'ok';
    res.status(ready ? 200 : 503).json({
      status: ready ? 'ready' : 'degraded',
      service: 'gaming-intelligence-api',
      version,
      environment: envCheck.runtime.nodeEnv,
      timestamp: new Date().toISOString(),
      database: {
        status: dbStatus,
        latencyMs: dbLatencyMs,
      },
      env: {
        ready: envCheck.ready,
        missing: envCheck.missing,
      },
    });
  });

  return router;
}
