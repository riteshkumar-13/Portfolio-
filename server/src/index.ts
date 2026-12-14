import { createApp } from './app.js';
import { env } from './config/env.js';
import { seedDatabase } from './db/seed.js';

async function bootstrap() {
  await seedDatabase();
  const app = createApp();

  app.listen(env.port, () => {
    console.log(`[server] Ritesh Kumar portfolio API running on http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('[server] Fatal startup error:', err);
  process.exit(1);
});
