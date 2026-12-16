import 'dotenv/config';
import mongoose from 'mongoose';
import { connectToDatabase } from '../lib/mongodb.ts';
import { ensureSeedData } from '../lib/seed.ts';

async function main() {
  console.log('Connecting to MongoDB Atlas...');
  await connectToDatabase();
  const result = await ensureSeedData();
  console.log('Seed complete:', result);
  if (!result.adminSeeded) {
    console.log(
      'Note: No new admin was created. Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ chars) in .env to create the initial admin user.'
    );
  }
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
