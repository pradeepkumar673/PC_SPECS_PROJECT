import 'dotenv/config';
import { createApp } from './app.js';
import { checkEnv, logStartupEnvStatus } from './config/env.js';
import { getPrismaClient } from './db/prisma.js';
import { createLogger } from './utils/logger.js';

const logger = createLogger({ level: process.env.LOG_LEVEL || 'info' });
const envCheck = checkEnv(process.env);
logStartupEnvStatus(envCheck, logger);

const prisma = getPrismaClient();
const app = createApp({ envSource: process.env, prisma, logger });
const { port, nodeEnv } = envCheck.runtime;

const server = app.listen(port, () => {
  logger.info('server_listening', {
    url: `http://localhost:${port}`,
    environment: nodeEnv,
  });
});

async function shutdown(signal) {
  logger.info('server_shutdown_initiated', { signal });
  server.close(async () => {
    try {
      await prisma.$disconnect();
    } finally {
      logger.info('server_shutdown_complete', { signal });
      process.exit(0);
    }
  });

  setTimeout(() => {
    logger.warn('server_shutdown_forced', { signal });
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
