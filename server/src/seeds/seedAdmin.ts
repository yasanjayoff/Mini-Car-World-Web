import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';

async function run(): Promise<void> {
  await connectDB();

  const email = env.ADMIN_EMAIL.toLowerCase();
  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 12);

  const existing = await User.findOne({ email });
  if (existing) {
    existing.name = env.ADMIN_NAME;
    existing.role = 'admin';
    existing.isActive = true;
    existing.passwordHash = passwordHash;
    await existing.save();
    console.info(`[AdminSeed] Updated admin user: ${email}`);
  } else {
    await User.create({
      name: env.ADMIN_NAME,
      email,
      passwordHash,
      phone: '+94 11 000 0000',
      role: 'admin',
      isActive: true,
    });
    console.info(`[AdminSeed] Created admin user: ${email}`);
  }

  await disconnectDB();
}

run().catch((err) => {
  console.error('[AdminSeed] Failed:', err);
  process.exit(1);
});
