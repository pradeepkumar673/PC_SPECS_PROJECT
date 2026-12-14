import 'dotenv/config';
import { createApp } from './app.js';
import { checkEnv, logStartupEnvStatus } from './config/env.js';
import { createLogger } from './utils/logger.js';

const logger = createLogger({ level: process.env.LOG_LEVEL || 'info' });
const envCheck = checkEnv(process.env);
logStartupEnvStatus(envCheck, logger);

const app = createApp({ envSource: process.env, logger });
const { port, nodeEnv } = envCheck.runtime;

app.listen(port, () => {
  logger.info('server_listening', {
    url: `http://localhost:${port}`,
    environment: nodeEnv,
  });
});
