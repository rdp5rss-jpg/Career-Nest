import type { VercelRequest, VercelResponse } from '@vercel/node';
import { generateCareerAdviceWithAi } from '../../lib/gemini.ts';
import {
  getQueryString,
  methodNotAllowed,
  parseBody,
  sendError,
  sendSuccess,
} from '../../lib/response.ts';
import { serializeQuizResult, serializeResume, serializeUser } from '../../lib/serializers.ts';
import { clampNumber, sanitizeString, sanitizeStringArray } from '../../lib/validation.ts';
import { authenticateRequest } from '../../middleware/authenticate.ts';
import { AdminLogModel } from '../../models/AdminLog.ts';
import { QuizResultModel } from '../../models/QuizResult.ts';
import { ResumeModel } from '../../models/Resume.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const action = getQueryString(req, 'action');
  const user = await authenticateRequest(req, res, { required: true });
  if (!user) return;

  if (action === 'logs') {
    if (req.method !== 'GET') {
      methodNotAllowed(res, ['GET']);
      return;
    }

    const logs = await AdminLogModel.find({ actorId: user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    sendSuccess(
      res,
      {
        logs: logs.map((log) => ({
          id: String(log._id),
          method: log.method,
          path: log.path,
          statusCode: log.statusCode,
          durationMs: log.durationMs,
          level: log.level,
          createdAt: log.createdAt,
        })),
      }
    );
    return;
  }

  if (action === 'profile') {
    if (req.method === 'GET') {
      sendSuccess(res, { user: serializeUser(user) });
      return;
    }
    if (req.method === 'PUT' || req.method === 'PATCH') {
      const body = parseBody(req);
      if (typeof body.fullName === 'string' && body.fullName.trim().length >= 2) {
        user.fullName = sanitizeString(body.fullName, 120);
      }
      if (typeof body.college === 'string') {
        user.college = sanitizeString(body.college, 180);
      }
      if (typeof body.branch === 'string') {
        user.branch = sanitizeString(body.branch, 120);
      }
      if (body.graduationYear !== undefined) {
        user.graduationYear = clampNumber(body.graduationYear, 2020, 2032, user.graduationYear);
      }
      if (body.cgpa !== undefined) {
        user.cgpa = Number(clampNumber(body.cgpa, 0, 10, user.cgpa).toFixed(2));
      }
      if (body.backlogs !== undefined) {
        user.backlogs = Math.round(clampNumber(body.backlogs, 0, 20, user.backlogs));
      }
      if (typeof body.bio === 'string') {
        user.bio = sanitizeString(body.bio, 600);
      }
      await user.save();
      sendSuccess(res, { user: serializeUser(user) }, 200, 'Profile updated.');
      return;
    }
    methodNotAllowed(res, ['GET', 'PUT', 'PATCH']);
    return;
  }

  if (action === 'skills') {
    if (req.method !== 'PUT') {
      methodNotAllowed(res, ['PUT']);
      return;
    }
    const body = parseBody(req);
    user.skillsChecked = sanitizeStringArray(body.skillsChecked, 80, 40);
    await user.save();
    sendSuccess(res, { skillsChecked: user.skillsChecked });
    return;
  }

  if (action === 'interview-prep') {
    if (req.method !== 'PUT') {
      methodNotAllowed(res, ['PUT']);
      return;
    }
    const body = parseBody(req);
    const questionId = sanitizeString(body.questionId, 60);
    const note = sanitizeString(body.note, 5000);
    if (!questionId) {
      sendError(res, 400, 'questionId is required.', 'VALIDATION_ERROR');
      return;
    }
    user.interviewNotes.set(questionId, note);
    await user.save();
    sendSuccess(res, { interviewNotes: Object.fromEntries(user.interviewNotes.entries()) });
    return;
  }

  if (action === 'quiz') {
    if (req.method === 'GET') {
      const history = await QuizResultModel.find({ studentId: user._id })
        .sort({ createdAt: -1 })
        .limit(10);
      sendSuccess(res, { results: history.map(serializeQuizResult) });
      return;
    }
    if (req.method === 'POST') {
      const body = parseBody(req);
      const track = body.recommendedTrack;
      if (
        track !== 'fullstack' &&
        track !== 'aiml' &&
        track !== 'backend' &&
        track !== 'analytics'
      ) {
        sendError(res, 400, 'Invalid recommendedTrack.', 'VALIDATION_ERROR');
        return;
      }

      const trackLabels: Record<string, string> = {
        fullstack: 'Full-Stack Product Engineer',
        aiml: 'Applied AI / ML Engineer',
        backend: 'Backend & Systems Engineer',
        analytics: 'Product Data & Quant Analyst',
      };

      const advice = await generateCareerAdviceWithAi({
        trackTitle: trackLabels[track],
        trackSummary: sanitizeString(body.trackSummary, 500),
        cgpa: user.cgpa,
        skills: user.skillsChecked,
      });

      const created = await QuizResultModel.create({
        studentId: user._id,
        answers: body.answers && typeof body.answers === 'object' ? body.answers : {},
        recommendedTrack: track,
        scores: body.scores && typeof body.scores === 'object' ? body.scores : {},
        topScore: Number(body.topScore) || 0,
        aiAdvice: advice.personalizedTip,
      });

      sendSuccess(
        res,
        { result: serializeQuizResult(created), focusNext: advice.focusNext },
        201
      );
      return;
    }
    methodNotAllowed(res, ['GET', 'POST']);
    return;
  }

  if (action === 'resumes') {
    if (req.method !== 'GET') {
      methodNotAllowed(res, ['GET']);
      return;
    }
    const resumes = await ResumeModel.find({ studentId: user._id })
      .sort({ createdAt: -1 })
      .limit(10);
    sendSuccess(res, { resumes: resumes.map(serializeResume) });
    return;
  }

  sendError(res, 404, `Unknown student endpoint: ${action}`, 'NOT_FOUND');
}
