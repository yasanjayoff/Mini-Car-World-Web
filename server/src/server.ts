import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { seedDatabase } from './seeds/seedDatabase.js';

async function bootstrap(): Promise<void> {
  await connectDB();
  if (env.USE_IN_MEMORY_DB && env.NODE_ENV === 'development') {
    await seedDatabase();
    console.info('[Seed] In-memory development database seeded.');
  }

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.info(`[Server] Mini Car World API listening on http://localhost:${env.PORT}`);
  });

  const shutdown = async (signal: string) => {
    console.info(`[Server] ${signal} received, shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});
