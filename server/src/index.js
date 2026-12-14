import 'dotenv/config';
import { createApp } from './app.js';
import { checkEnv, logStartupEnvStatus } from './config/env.js';

const envCheck = checkEnv(process.env);
logStartupEnvStatus(envCheck);

const app = createApp({ envSource: process.env });
const { port, nodeEnv } = envCheck.runtime;

app.listen(port, () => {
  console.info(
    `[server] Gaming Intelligence API listening on http://localhost:${port} (${nodeEnv})`
  );
});
