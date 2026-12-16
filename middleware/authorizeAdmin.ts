import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sendError } from '../lib/response.ts';
import type { IUser } from '../models/User.ts';
import { authenticateRequest } from './authenticate.ts';

export async function authorizeAdmin(
  req: VercelRequest,
  res: VercelResponse
): Promise<IUser | null> {
  const user = await authenticateRequest(req, res, { required: true });
  if (!user) return null;

  if (user.role !== 'admin') {
    sendError(res, 403, 'Administrator access required.', 'FORBIDDEN_ADMIN_ONLY');
    return null;
  }
  return user;
}
