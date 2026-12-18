import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { ensureAdminAccount } from '../services/adminBootstrap.js';

async function run(): Promise<void> {
  try {
    await connectDB();
    const result = await ensureAdminAccount({
      name: env.ADMIN_NAME,
      email: env.ADMIN_EMAIL,
      password: env.ADMIN_PASSWORD,
    });

    if (result.status === 'missing-password') {
      throw new Error('Set ADMIN_PASSWORD in server/.env before initializing the admin account.');
    }
    if (result.status === 'existing-account') {
      throw new Error(
        'The configured admin email belongs to a non-admin account; its credentials and role were preserved.',
      );
    }
    console.info(
      result.status === 'created'
        ? '[AdminSeed] Admin account initialized.'
        : '[AdminSeed] Existing admin account preserved.',
    );
  } finally {
    await disconnectDB();
  }
}

run().catch(() => {
  console.error('[AdminSeed] Failed. Check server configuration and database availability.');
  process.exitCode = 1;
});
