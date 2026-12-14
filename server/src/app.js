import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { checkEnv } from './config/env.js';
import { createHealthRouter } from './routes/health.routes.js';

export function createApp({ envSource = process.env } = {}) {
  const app = express();
  const envCheck = checkEnv(envSource);

  app.use(helmet());
  app.use(
    cors({
      origin: envCheck.runtime.clientOrigin,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.use('/api/health', createHealthRouter({ envSource }));

  app.use((req, res) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: `Route ${req.method} ${req.originalUrl} was not found.`,
        details: [],
      },
    });
  });

  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    res.status(status).json({
      error: {
        code: err.code || 'INTERNAL_SERVER_ERROR',
        message: status >= 500 ? 'An unexpected server error occurred.' : err.message,
        details: [],
      },
    });
  });

  return app;
}
