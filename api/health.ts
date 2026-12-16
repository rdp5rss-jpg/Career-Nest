import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isGeminiConfigured } from '../lib/gemini.ts';
import { connectToDatabase, isMongoConfigured } from '../lib/mongodb.ts';
import { methodNotAllowed, sendSuccess } from '../lib/response.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    methodNotAllowed(res, ['GET']);
    return;
  }

  const dbConfigured = isMongoConfigured();
  let dbConnected = false;
  let dbError = '';

  if (dbConfigured) {
    try {
      await connectToDatabase();
      dbConnected = true;
    } catch (err) {
      dbError = err instanceof Error ? err.message : 'Database connection error';
    }
  }

  sendSuccess(res, {
    ok: true,
    databaseConfigured: dbConfigured,
    databaseConnected: dbConnected,
    databaseError: dbError || undefined,
    aiConfigured: isGeminiConfigured(),
    model: 'gemini-2.5-flash',
    runtime: 'vercel-serverless-node',
  });
}
