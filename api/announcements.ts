import type { VercelRequest, VercelResponse } from '@vercel/node';
import { connectToDatabase, DatabaseConfigError } from '../lib/mongodb.ts';
import { methodNotAllowed, sendError, sendSuccess } from '../lib/response.ts';
import { ensureSeedData } from '../lib/seed.ts';
import { serializeAnnouncement } from '../lib/serializers.ts';
import { AnnouncementModel } from '../models/Announcement.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    methodNotAllowed(res, ['GET']);
    return;
  }

  try {
    await connectToDatabase();
    await ensureSeedData();
    const items = await AnnouncementModel.find({ published: true })
      .sort({ createdAt: -1 })
      .limit(12);
    sendSuccess(res, { announcements: items.map(serializeAnnouncement) });
  } catch (err) {
    if (err instanceof DatabaseConfigError) {
      sendError(res, 503, err.message, 'DATABASE_NOT_CONFIGURED');
      return;
    }
    sendError(res, 500, 'Failed to fetch announcements.', 'ANNOUNCEMENTS_ERROR');
  }
}
