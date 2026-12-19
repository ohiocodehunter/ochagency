import 'dotenv/config';
import { connectDB } from './db.js';
import { ensureSeeded } from './seedData.js';

async function run() {
  await connectDB();
  await ensureSeeded({ force: process.argv.includes('--force') });
  console.log('MongoDB seed complete.');
  process.exit(0);
}

run().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
