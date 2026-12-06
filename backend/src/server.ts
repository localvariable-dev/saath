import { buildApp } from './app.js';
import { env } from './config/env.js';

async function start() {
  const app = await buildApp();
  try {
    await app.listen({ port: env.PORT, host: '0.0.0.0' });
    app.log.info(`Saath API listening on http://localhost:${env.PORT} (Swagger at /docs)`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
