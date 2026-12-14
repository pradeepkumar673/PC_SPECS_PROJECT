import { Router } from 'express';
import { checkEnv } from '../config/env.js';

export function createHealthRouter({ envSource = process.env, version = '0.1.0' } = {}) {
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

  return router;
}
