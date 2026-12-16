import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  clearAuthCookie,
  hashPassword,
  setAuthCookie,
  signAuthToken,
  verifyPassword,
} from '../../lib/auth.ts';
import { connectToDatabase, DatabaseConfigError } from '../../lib/mongodb.ts';
import { applyRateLimit } from '../../lib/rateLimit.ts';
import {
  getQueryString,
  methodNotAllowed,
  parseBody,
  sendError,
  sendSuccess,
} from '../../lib/response.ts';
import { serializeUser } from '../../lib/serializers.ts';
import {
  clampNumber,
  isStrongPassword,
  isValidEmail,
  normalizeEmail,
  sanitizeString,
} from '../../lib/validation.ts';
import { authenticateRequest } from '../../middleware/authenticate.ts';
import { ApplicationModel } from '../../models/Application.ts';
import { UserModel } from '../../models/User.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const action = getQueryString(req, 'action');

  if (action === 'register') {
    if (req.method !== 'POST') {
      methodNotAllowed(res, ['POST']);
      return;
    }
    if (!applyRateLimit(req, res, 'auth-register', 15, 15 * 60 * 1000)) return;

    const body = parseBody(req);
    const fullName = sanitizeString(body.fullName, 120);
    const emailRaw = sanitizeString(body.email, 254);
    const password = typeof body.password === 'string' ? body.password : '';
    const college = sanitizeString(body.college, 180);
    const branch = sanitizeString(body.branch, 120) || 'Computer Science & Engineering';
    const graduationYear = clampNumber(body.graduationYear, 2020, 2032, 2026);
    const cgpa = clampNumber(body.cgpa, 0, 10, 8.3);

    if (!fullName || fullName.length < 2) {
      sendError(res, 400, 'Please enter your full name.', 'VALIDATION_ERROR');
      return;
    }
    if (!isValidEmail(emailRaw)) {
      sendError(res, 400, 'Please enter a valid email address.', 'VALIDATION_ERROR');
      return;
    }
    if (!isStrongPassword(password)) {
      sendError(res, 400, 'Password must be between 8 and 128 characters.', 'VALIDATION_ERROR');
      return;
    }

    const email = normalizeEmail(emailRaw);

    try {
      await connectToDatabase();
      const existing = await UserModel.findOne({ email });
      if (existing) {
        sendError(res, 409, 'An account with this email already exists. Please sign in.', 'EMAIL_EXISTS');
        return;
      }

      const passwordHash = await hashPassword(password);
      // Security rule: public registration ALWAYS creates a student account. Never admin.
      const user = await UserModel.create({
        fullName,
        email,
        passwordHash,
        role: 'student',
        accountStatus: 'active',
        college,
        branch,
        graduationYear,
        cgpa,
        backlogs: 0,
      });

      const token = signAuthToken({
        sub: String(user._id),
        email: user.email,
        role: 'student',
        name: user.fullName,
      });
      setAuthCookie(res, token, true);
      sendSuccess(res, { user: serializeUser(user), appliedJobIds: [] }, 201, 'Account created.');
    } catch (err) {
      if (err instanceof DatabaseConfigError) {
        sendError(res, 503, err.message, 'DATABASE_NOT_CONFIGURED');
        return;
      }
      sendError(res, 500, 'Registration failed.', 'REGISTER_ERROR');
    }
    return;
  }

  if (action === 'login') {
    if (req.method !== 'POST') {
      methodNotAllowed(res, ['POST']);
      return;
    }
    if (!applyRateLimit(req, res, 'auth-login', 20, 15 * 60 * 1000)) return;

    const body = parseBody(req);
    const emailRaw = sanitizeString(body.email, 254);
    const password = typeof body.password === 'string' ? body.password : '';
    const remember = body.keepSignedIn !== false;
    const expectedRole =
      body.expectedRole === 'admin' || body.expectedRole === 'student'
        ? body.expectedRole
        : undefined;

    if (!isValidEmail(emailRaw) || !password) {
      sendError(res, 400, 'Please enter a valid email and password.', 'VALIDATION_ERROR');
      return;
    }

    const email = normalizeEmail(emailRaw);

    try {
      await connectToDatabase();
      const user = await UserModel.findOne({ email }).select('+passwordHash');
      if (!user) {
        sendError(res, 401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
        return;
      }

      if (user.accountStatus === 'suspended') {
        sendError(
          res,
          403,
          'This account has been suspended. Contact the Career Nest administrator.',
          'ACCOUNT_SUSPENDED'
        );
        return;
      }

      const valid = await verifyPassword(password, user.passwordHash);
      if (!valid) {
        sendError(res, 401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
        return;
      }

      if (expectedRole === 'admin' && user.role !== 'admin') {
        sendError(
          res,
          403,
          'Administrator credentials required to access the admin portal.',
          'FORBIDDEN_ADMIN_ONLY'
        );
        return;
      }

      const token = signAuthToken(
        {
          sub: String(user._id),
          email: user.email,
          role: user.role,
          name: user.fullName,
        },
        remember
      );
      setAuthCookie(res, token, remember);

      const apps = await ApplicationModel.find({ studentId: user._id }).select('jobId');
      const appliedJobIds = apps.map((a) => String(a.jobId));

      sendSuccess(res, { user: serializeUser(user), appliedJobIds });
    } catch (err) {
      if (err instanceof DatabaseConfigError) {
        sendError(res, 503, err.message, 'DATABASE_NOT_CONFIGURED');
        return;
      }
      sendError(res, 500, 'Login failed.', 'LOGIN_ERROR');
    }
    return;
  }

  if (action === 'logout') {
    if (req.method !== 'POST') {
      methodNotAllowed(res, ['POST']);
      return;
    }
    clearAuthCookie(res);
    sendSuccess(res, { loggedOut: true });
    return;
  }

  if (action === 'me') {
    if (req.method !== 'GET') {
      methodNotAllowed(res, ['GET']);
      return;
    }
    const user = await authenticateRequest(req, res, { required: false });
    if (!user) {
      sendSuccess(res, { user: null, appliedJobIds: [] });
      return;
    }
    const apps = await ApplicationModel.find({ studentId: user._id }).select('jobId');
    sendSuccess(res, {
      user: serializeUser(user),
      appliedJobIds: apps.map((a) => String(a.jobId)),
    });
    return;
  }

  if (action === 'change-password') {
    if (req.method !== 'PUT') {
      methodNotAllowed(res, ['PUT']);
      return;
    }
    if (!applyRateLimit(req, res, 'auth-password', 10, 15 * 60 * 1000)) return;

    const sessionUser = await authenticateRequest(req, res, { required: true });
    if (!sessionUser) return;

    const body = parseBody(req);
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (!currentPassword || !isStrongPassword(newPassword)) {
      sendError(
        res,
        400,
        'Enter your current password and a new password of at least 8 characters.',
        'VALIDATION_ERROR'
      );
      return;
    }

    const userWithHash = await UserModel.findById(sessionUser._id).select('+passwordHash');
    if (!userWithHash) {
      sendError(res, 404, 'User not found.', 'NOT_FOUND');
      return;
    }

    const ok = await verifyPassword(currentPassword, userWithHash.passwordHash);
    if (!ok) {
      sendError(res, 401, 'Current password is incorrect.', 'INVALID_PASSWORD');
      return;
    }

    userWithHash.passwordHash = await hashPassword(newPassword);
    await userWithHash.save();
    sendSuccess(res, { updated: true }, 200, 'Password updated successfully.');
    return;
  }

  sendError(res, 404, `Unknown auth endpoint: ${action}`, 'NOT_FOUND');
}
