import type { VercelRequest, VercelResponse } from '@vercel/node';
import { connectToDatabase, DatabaseConfigError } from '../lib/mongodb.ts';
import { applyRateLimit } from '../lib/rateLimit.ts';
import { methodNotAllowed, parseBody, sendError, sendSuccess } from '../lib/response.ts';
import { serializeContact } from '../lib/serializers.ts';
import { isValidEmail, normalizeEmail, sanitizeString } from '../lib/validation.ts';
import { ContactModel } from '../models/Contact.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    methodNotAllowed(res, ['POST']);
    return;
  }

  if (!applyRateLimit(req, res, 'contact', 10, 15 * 60 * 1000)) return;

  const body = parseBody(req);
  const name = sanitizeString(body.name, 120);
  const emailRaw = sanitizeString(body.email, 254);
  const subject = sanitizeString(body.subject, 180) || 'Campus / General Inquiry';
  const message = sanitizeString(body.message, 3000);
  const roleType =
    body.roleType === 'student' || body.roleType === 'recruiter' || body.roleType === 'tpo'
      ? body.roleType
      : 'tpo';

  if (!name || !isValidEmail(emailRaw) || message.length < 10) {
    sendError(
      res,
      400,
      'Please enter your name, a valid email address, and a brief note (at least 10 characters).',
      'VALIDATION_ERROR'
    );
    return;
  }

  try {
    await connectToDatabase();
    const created = await ContactModel.create({
      name,
      email: normalizeEmail(emailRaw),
      roleType,
      subject,
      message,
      status: 'new',
    });
    sendSuccess(res, serializeContact(created), 201, 'Message received by Career Nest.');
  } catch (err) {
    if (err instanceof DatabaseConfigError) {
      sendError(res, 503, err.message, 'DATABASE_NOT_CONFIGURED');
      return;
    }
    sendError(res, 500, 'Could not submit inquiry right now.', 'CONTACT_ERROR');
  }
}
