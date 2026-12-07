import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from './seedDatabase.js';

async function main(): Promise<void> {
  await connectDB();
  await seedDatabase();
  console.info('[Seed] Database seeded successfully.');
  await disconnectDB();
}

main().catch((err) => {
  console.error('[Seed] Failed:', err);
  process.exit(1);
});
