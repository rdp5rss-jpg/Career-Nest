import 'dotenv/config';
import mongoose from 'mongoose';
import { connectToDatabase } from '../lib/mongodb.ts';
import { ensureSeedData } from '../lib/seed.ts';

async function main() {
  console.log('Connecting to MongoDB Atlas...');
  await connectToDatabase();
  const result = await ensureSeedData({ includeAdmin: false });
  console.log('Demo catalog seed complete:', {
    jobsSeeded: result.jobsSeeded,
    projectsSeeded: result.projectsSeeded,
    announcementsSeeded: result.announcementsSeeded,
  });
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Demo catalog seed failed:', err);
  process.exit(1);
});
