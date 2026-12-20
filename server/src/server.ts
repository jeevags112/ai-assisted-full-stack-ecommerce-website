import { app } from './app.js';
import { connectDatabase } from './config/database.js';
import { env } from './config/env.js';
import { seedProductsIfEmpty } from './scripts/seed.js';

async function start(): Promise<void> {
  await connectDatabase();
  if (env.seedDatabase) await seedProductsIfEmpty();
  app.listen(env.port, () => console.info(`API listening on http://localhost:${env.port}`));
}

start().catch((error) => {
  console.error('Unable to start server:', error);
  process.exit(1);
});
