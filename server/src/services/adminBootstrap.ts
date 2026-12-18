import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { strongPassword } from '../validators/auth.validators.js';

export type AdminBootstrapResult =
  | { status: 'created' }
  | { status: 'already-admin' }
  | { status: 'existing-account' }
  | { status: 'missing-password' };

export async function ensureAdminAccount(options: {
  name: string;
  email: string;
  password: string;
}): Promise<AdminBootstrapResult> {
  const email = options.email.trim().toLowerCase();
  const existing = await User.findOne({ email }).select('_id role').lean();
  if (existing) {
    return { status: existing.role === 'admin' ? 'already-admin' : 'existing-account' };
  }

  if (!options.password) {
    return { status: 'missing-password' };
  }
  if (!strongPassword.safeParse(options.password).success) {
    throw new Error('ADMIN_PASSWORD must meet the configured password requirements.');
  }

  const passwordHash = await bcrypt.hash(options.password, 12);
  try {
    await User.create({
      name: options.name.trim(),
      email,
      passwordHash,
      phone: '',
      role: 'admin',
      isActive: true,
    });
    return { status: 'created' };
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    ) {
      const concurrentAccount = await User.findOne({ email }).select('_id role').lean();
      if (concurrentAccount) {
        return {
          status: concurrentAccount.role === 'admin' ? 'already-admin' : 'existing-account',
        };
      }
    }
    throw error;
  }
}
