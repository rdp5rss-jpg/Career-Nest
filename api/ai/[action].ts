import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  analyzeResumeWithAi,
  evaluateInterviewWithAi,
  extractTextFromPdfBase64,
  generateCareerAdviceWithAi,
} from '../../lib/gemini.ts';
import { connectToDatabase, DatabaseConfigError } from '../../lib/mongodb.ts';
import { applyRateLimit } from '../../lib/rateLimit.ts';
import {
  getQueryString,
  methodNotAllowed,
  parseBody,
  sendError,
  sendSuccess,
} from '../../lib/response.ts';
import { sanitizeString } from '../../lib/validation.ts';
import { authenticateRequest } from '../../middleware/authenticate.ts';
import { ResumeModel } from '../../models/Resume.ts';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    methodNotAllowed(res, ['POST']);
    return;
  }

  const action = getQueryString(req, 'action');
  if (!applyRateLimit(req, res, `ai-${action}`, 40, 15 * 60 * 1000)) return;

  const body = parseBody(req);

  if (action === 'extract-pdf') {
    const user = await authenticateRequest(req, res, { required: true });
    if (!user) return;

    const fileName = sanitizeString(body.fileName, 200) || 'resume.pdf';
    const base64Data = typeof body.base64Data === 'string' ? body.base64Data : '';

    if (!base64Data || base64Data.length > 6_000_000) {
      sendError(
        res,
        400,
        'Please upload a PDF file under 4 MB.',
        'INVALID_PDF_SIZE'
      );
      return;
    }

    try {
      const result = extractTextFromPdfBase64(base64Data);
      sendSuccess(res, {
        fileName,
        text: result.text,
        isScanned: result.isScanned,
        pageEstimate: result.pageEstimate,
      });
    } catch (err) {
      sendError(
        res,
        400,
        err instanceof Error ? err.message : 'Unable to parse PDF file.',
        'PDF_PARSE_ERROR'
      );
    }
    return;
  }

  if (action === 'ats-analyze') {
    const user = await authenticateRequest(req, res, { required: true });
    if (!user) return;

    const resumeText = typeof body.resumeText === 'string' ? body.resumeText.trim() : '';
    const targetRole = sanitizeString(body.targetRole, 60) || 'fullstack';
    const jobDescription = typeof body.jobDescription === 'string' ? body.jobDescription.trim() : '';
    const fileName = sanitizeString(body.fileName, 200) || 'resume-draft.txt';
    const fileUrl = sanitizeString(body.fileUrl, 500);

    if (resumeText.length < 30) {
      sendError(
        res,
        400,
        'Please provide at least 30 characters of resume text to analyze.',
        'VALIDATION_ERROR'
      );
      return;
    }

    const analysis = await analyzeResumeWithAi(resumeText, targetRole, jobDescription);

    try {
      await connectToDatabase();
      const saved = await ResumeModel.create({
        studentId: user._id,
        fileName,
        fileUrl,
        targetRole,
        jobDescriptionSnippet: jobDescription.slice(0, 2000),
        extractedText: resumeText.slice(0, 20000),
        analysisResults: analysis,
      });
      sendSuccess(res, { analysis, savedResumeId: String(saved._id) });
    } catch (err) {
      sendError(
        res,
        err instanceof DatabaseConfigError ? 503 : 500,
        err instanceof DatabaseConfigError
          ? err.message
          : 'Could not save your resume analysis. Please try again.',
        err instanceof DatabaseConfigError ? 'DATABASE_NOT_CONFIGURED' : 'RESUME_SAVE_FAILED'
      );
    }
    return;
  }

  if (action === 'interview-feedback') {
    const question = sanitizeString(body.question, 600);
    const companyTag = sanitizeString(body.companyTag, 160);
    const trackLabel = sanitizeString(body.trackLabel, 120);
    const sampleOutline = sanitizeString(body.sampleOutline, 1500);
    const userNotes = typeof body.userNotes === 'string' ? body.userNotes.trim() : '';
    const keySignals = Array.isArray(body.keySignals)
      ? body.keySignals.map((s) => sanitizeString(s, 300)).filter(Boolean)
      : [];

    if (userNotes.length < 10) {
      sendError(
        res,
        400,
        'Write at least 10 characters of notes in your scratchpad before requesting feedback.',
        'VALIDATION_ERROR'
      );
      return;
    }

    const feedback = await evaluateInterviewWithAi({
      question,
      companyTag,
      trackLabel,
      keySignals,
      sampleOutline,
      userNotes,
    });
    sendSuccess(res, { feedback });
    return;
  }

  if (action === 'career-recommendation') {
    const trackTitle = sanitizeString(body.trackTitle, 140) || 'Full-Stack Product Engineer';
    const trackSummary = sanitizeString(body.trackSummary, 600);
    const cgpa = typeof body.cgpa === 'number' ? body.cgpa : undefined;
    const skills = Array.isArray(body.skills)
      ? body.skills.map((s) => sanitizeString(s, 60)).filter(Boolean)
      : [];

    const advice = await generateCareerAdviceWithAi({
      trackTitle,
      trackSummary,
      cgpa,
      skills,
    });
    sendSuccess(res, { advice });
    return;
  }

  sendError(res, 404, `Unknown AI endpoint: ${action}`, 'NOT_FOUND');
}
