import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getTokenFromRequest, verifyAuthToken } from '../lib/auth.ts';
import { connectToDatabase, DatabaseConfigError } from '../lib/mongodb.ts';
import { sendError } from '../lib/response.ts';
import { UserModel, type IUser } from '../models/User.ts';

export async function authenticateRequest(
  req: VercelRequest,
  res: VercelResponse,
  options: { required?: boolean } = { required: true }
): Promise<IUser | null> {
  const token = getTokenFromRequest(req);
  if (!token) {
    if (options.required) {
      sendError(res, 401, 'Authentication required. Please sign in.', 'UNAUTHORIZED');
    }
    return null;
  }

  const decoded = verifyAuthToken(token);
  if (!decoded) {
    if (options.required) {
      sendError(res, 401, 'Session expired or invalid. Please sign in again.', 'INVALID_SESSION');
    }
    return null;
  }

  try {
    await connectToDatabase();
    const user = await UserModel.findById(decoded.sub);
    if (!user) {
      if (options.required) {
        sendError(res, 401, 'Account not found.', 'ACCOUNT_NOT_FOUND');
      }
      return null;
    }
    if (user.accountStatus === 'suspended') {
      if (options.required) {
        sendError(res, 403, 'This account has been suspended by an administrator.', 'ACCOUNT_SUSPENDED');
      }
      return null;
    }
    return user;
  } catch (err) {
    if (err instanceof DatabaseConfigError) {
      if (options.required) {
        sendError(res, 503, err.message, 'DATABASE_NOT_CONFIGURED');
      }
      return null;
    }
    if (options.required) {
      sendError(res, 500, 'Failed to verify authentication session.', 'AUTH_ERROR');
    }
    return null;
  }
}
