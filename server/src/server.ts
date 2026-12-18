import './dnsFix.js';
// ...rest of your imports
import { createApp } from './app.js';
import { connectDB, disconnectDB, getDbHealth } from './config/db.js';
import { env } from './config/env.js';
import { ensureAdminAccount } from './services/adminBootstrap.js';
import { seedDatabase } from './seeds/seedDatabase.js';

async function bootstrap(): Promise<void> {
  await connectDB();
  if (getDbHealth().mode === 'in-memory' && env.NODE_ENV === 'development') {
    await seedDatabase();
    console.info('[Seed] In-memory development database seeded.');
  }

  const adminResult = await ensureAdminAccount({
    name: env.ADMIN_NAME,
    email: env.ADMIN_EMAIL,
    password: env.ADMIN_PASSWORD,
  });
  if (adminResult.status === 'missing-password') {
    console.warn('[Seed] Admin account was not initialized because ADMIN_PASSWORD is unset.');
  } else if (adminResult.status === 'existing-account') {
    console.warn('[Seed] Configured admin email belongs to a non-admin account; left unchanged.');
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
