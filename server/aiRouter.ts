import { Router, type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const MODEL_ID = 'gemini-helium';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function clampString(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function clampStringArray(val: unknown, maxItems = 25, maxLen = 80): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string')
    .map((s) => s.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function getErrorInfo(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; code?: number; message?: string };
  const rawStatus = anyErr?.status ?? anyErr?.code ?? 500;
  const status =
    typeof rawStatus === 'number' && rawStatus >= 400 && rawStatus < 600
      ? rawStatus
      : 500;
  const rawMsg = anyErr?.message || 'Unexpected Gemini service error.';
  if (status === 400 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(rawMsg)) {
    return {
      status,
      message:
        'Gemini API key was rejected or is missing permissions. Please verify GEMINI_API_KEY in environment secrets.',
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED/i.test(rawMsg)) {
    return {
      status: 429,
      message:
        'Gemini rate limit reached briefly. Wait a moment and retry, or check quota for your API key.',
    };
  }
  return { status, message: rawMsg };
}

async function runWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const { status } = getErrorInfo(err);
      const retryable = status === 429 || status >= 500;
      if (!retryable || attempt === maxRetries) {
        throw err;
      }
      const delayMs = 450 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function parseJsonSafe<T>(text: string | undefined, fallback: T): T {
  if (!text) return fallback;
  const trimmed = text.trim();
  const stripped = trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '');
  return JSON.parse(stripped) as T;
}

export function createAiRouter(): Router {
  const router = Router();

  router.get('/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  // 1. AI Career Twin Profile Diagnosis
  router.post('/ai/career-twin', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured yet. Add your Google AI Studio key in Settings > Secrets (or Vercel Environment Variables) to activate AI Career Twin.',
      });
      return;
    }

    const studentName = clampString(req.body?.studentName, 80, 'Student');
    const targetRole = clampString(req.body?.targetRole, 100, 'Full-Stack Developer');
    const batch = Number(req.body?.batch) || 2026;
    const cgpa = Math.min(10, Math.max(0, Number(req.body?.cgpa) || 8.0));
    const degree = clampString(req.body?.degree, 100, 'B.Tech CSE');
    const skills = clampStringArray(req.body?.skills, 25, 60);
    const projectsCount = Math.max(0, Number(req.body?.projectsCount) || 0);
    const atsScore = Math.min(100, Math.max(0, Number(req.body?.atsScore) || 0));
    const appliedCount = Math.max(0, Number(req.body?.appliedCount) || 0);
    const savedCount = Math.max(0, Number(req.body?.savedCount) || 0);
    const goalNotes = clampString(req.body?.goalNotes, 500, '');

    try {
      const interaction = await runWithRetry(() =>
        ai.interactions.create({
          model: MODEL_ID,
          store: false,
          generation_config: { thinking_level: 'low' },
          system_instruction:
            'You are the Career Nest AI Career Twin engine for Indian engineering and college students preparing for internships and fresher placements. Output honest, actionable, encouraging, and concrete guidance tailored strictly to their numbers.',
          input: `Analyze this student's placement profile and synthesize their AI Career Twin snapshot:
- Name: ${studentName}
- Target Role: ${targetRole}
- Degree & Batch: ${degree}, Batch ${batch}
- Current CGPA: ${cgpa.toFixed(2)} / 10
- Verified Skills Checked: ${skills.length > 0 ? skills.join(', ') : 'None checked yet'}
- Projects Portfolio Count: ${projectsCount}
- Latest ATS Resume Score: ${atsScore}/100
- Jobs Applied / Tracked: ${appliedCount} (Saved: ${savedCount})
- Student Goal Notes: ${goalNotes || 'Targeting campus + off-campus product engineering placements.'}`,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                readinessScore: { type: 'integer' },
                headline: { type: 'string' },
                personaSummary: { type: 'string' },
                targetRoleFit: { type: 'string' },
                strengths: { type: 'array', items: { type: 'string' } },
                blindSpots: { type: 'array', items: { type: 'string' } },
                immediateMoves: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      title: { type: 'string' },
                      impact: { type: 'string' },
                      eta: { type: 'string' },
                    },
                    required: ['title', 'impact', 'eta'],
                  },
                },
              },
              required: [
                'readinessScore',
                'headline',
                'personaSummary',
                'targetRoleFit',
                'strengths',
                'blindSpots',
                'immediateMoves',
              ],
            },
          },
        })
      );

      const parsed = parseJsonSafe(interaction.output_text, null);
      if (!parsed) {
        res.status(502).json({ error: 'Received empty response from AI Career Twin.' });
        return;
      }
      res.json(parsed);
    } catch (err) {
      const info = getErrorInfo(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  // 2. AI Career Twin Interactive Chat (Stateless multi-turn)
  router.post('/ai/twin-chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured yet. Add your Google AI Studio key in Settings > Secrets (or Vercel Environment Variables) to chat with your AI Career Twin.',
      });
      return;
    }

    const rawMessages: unknown[] = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const safeMessages = rawMessages
      .filter(
        (m: unknown): m is { role: 'user' | 'assistant'; text: string } =>
          typeof m === 'object' &&
          m !== null &&
          ((m as { role?: unknown }).role === 'user' ||
            (m as { role?: unknown }).role === 'assistant') &&
          typeof (m as { text?: unknown }).text === 'string'
      )
      .slice(-10)
      .map((m: { role: 'user' | 'assistant'; text: string }) => ({
        role: m.role,
        text: m.text.trim().slice(0, 1200),
      }))
      .filter((m: { role: 'user' | 'assistant'; text: string }) => m.text.length > 0);

    if (safeMessages.length === 0) {
      res.status(400).json({ error: 'Please provide a message for your AI Career Twin.' });
      return;
    }

    const ctx = req.body?.profileContext || {};
    const targetRole = clampString(ctx.targetRole, 80, 'Software Developer');
    const cgpa = Number(ctx.cgpa) || 8.0;
    const batch = Number(ctx.batch) || 2026;
    const skills = clampStringArray(ctx.skills, 20, 50);

    const transcript = safeMessages
      .map(
        (m: { role: 'user' | 'assistant'; text: string }) =>
          `${m.role === 'user' ? 'Student' : 'AI Career Twin'}: ${m.text}`
      )
      .join('\n\n');

    try {
      const interaction = await runWithRetry(() =>
        ai.interactions.create({
          model: MODEL_ID,
          store: false,
          generation_config: { thinking_level: 'minimal' },
          system_instruction: `You are the student's Career Nest AI Career Twin. Keep responses concise (3-5 focused sentences or short bullet points), specific to Indian campus and off-campus tech hiring, and grounded in their profile: Target Role=${targetRole}, Batch=${batch}, CGPA=${cgpa}, Skills=${skills.join(', ') || 'Not listed'}.`,
          input: `Conversation so far:\n${transcript}\n\nRespond to the student's latest question directly as their AI Career Twin:`,
        })
      );

      res.json({
        reply:
          interaction.output_text?.trim() ||
          'I could not generate a response right now. Please try asking again.',
      });
    } catch (err) {
      const info = getErrorInfo(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  // 3. AI Career Roadmap Generator
  router.post('/ai/roadmap', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured yet. Add your Google AI Studio key in Settings > Secrets (or Vercel Environment Variables) to generate custom AI roadmaps.',
      });
      return;
    }

    const targetRole = clampString(req.body?.targetRole, 100, 'Full-Stack Developer');
    const currentLevel = clampString(req.body?.currentLevel, 60, 'Beginner / 2nd Year');
    const hoursPerWeek = Math.min(50, Math.max(2, Number(req.body?.hoursPerWeek) || 12));
    const weeks = Math.min(16, Math.max(4, Number(req.body?.weeks) || 8));
    const currentSkills = clampString(req.body?.currentSkills, 400, 'HTML, CSS, Basic C/Python');
    const goal = clampString(req.body?.goal, 300, 'Crack a summer internship or fresher SWE role');

    try {
      const interaction = await runWithRetry(() =>
        ai.interactions.create({
          model: MODEL_ID,
          store: false,
          generation_config: { thinking_level: 'low' },
          system_instruction:
            'You are a senior engineering mentor building realistic, project-backed placement roadmaps for college students. Return 4 to 6 concrete phases with free learning resources and deliverable project milestones.',
          input: `Build a structured ${weeks}-week Career Roadmap for:
- Target Role: ${targetRole}
- Current Standing: ${currentLevel}
- Weekly Study Capacity: ${hoursPerWeek} hours/week
- Current Skills: ${currentSkills}
- Primary Goal: ${goal}`,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                roleTitle: { type: 'string' },
                summary: { type: 'string' },
                targetCompensationBand: { type: 'string' },
                phases: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      weekLabel: { type: 'string' },
                      title: { type: 'string' },
                      focusArea: { type: 'string' },
                      tasks: { type: 'array', items: { type: 'string' } },
                      projectMilestone: { type: 'string' },
                      freeResources: { type: 'array', items: { type: 'string' } },
                    },
                    required: [
                      'weekLabel',
                      'title',
                      'focusArea',
                      'tasks',
                      'projectMilestone',
                      'freeResources',
                    ],
                  },
                },
              },
              required: ['roleTitle', 'summary', 'targetCompensationBand', 'phases'],
            },
          },
        })
      );

      const parsed = parseJsonSafe(interaction.output_text, null);
      if (!parsed) {
        res.status(502).json({ error: 'Received empty roadmap output from Gemini.' });
        return;
      }
      res.json(parsed);
    } catch (err) {
      const info = getErrorInfo(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  // 4. AI Skill Gap Analyzer
  router.post('/ai/skill-gap', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured yet. Add your Google AI Studio key in Settings > Secrets (or Vercel Environment Variables) to run AI Skill Gap Analysis.',
      });
      return;
    }

    const targetRole = clampString(req.body?.targetRole, 100, 'Frontend Developer');
    const currentSkillsText = clampString(req.body?.currentSkillsText, 1200, '');
    const jobDescription = clampString(req.body?.jobDescription, 2000, '');

    if (!currentSkillsText && !jobDescription) {
      res.status(400).json({ error: 'Enter your current skills or paste a job description first.' });
      return;
    }

    try {
      const interaction = await runWithRetry(() =>
        ai.interactions.create({
          model: MODEL_ID,
          store: false,
          generation_config: { thinking_level: 'low' },
          system_instruction:
            'You are a technical hiring bar-raiser evaluating a student against a target software/data role. Produce honest match estimates, clear missing fundamentals, free study resources, and portfolio project ideas that directly close the gap.',
          input: `Evaluate skill readiness for Target Role: ${targetRole}
Student's Current Skills / Resume Snapshot:
${currentSkillsText || 'Not specified'}

Target Job Description (optional):
${jobDescription || 'General fresher/intern industry benchmark for this role'}`,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                matchScore: { type: 'integer' },
                summary: { type: 'string' },
                matchedSkills: { type: 'array', items: { type: 'string' } },
                criticalMissing: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      skill: { type: 'string' },
                      whyItMatters: { type: 'string' },
                      freeResource: { type: 'string' },
                    },
                    required: ['skill', 'whyItMatters', 'freeResource'],
                  },
                },
                niceToHave: { type: 'array', items: { type: 'string' } },
                learningOrder: { type: 'array', items: { type: 'string' } },
                bridgeProjects: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      title: { type: 'string' },
                      description: { type: 'string' },
                      skillsCovered: { type: 'array', items: { type: 'string' } },
                    },
                    required: ['title', 'description', 'skillsCovered'],
                  },
                },
              },
              required: [
                'matchScore',
                'summary',
                'matchedSkills',
                'criticalMissing',
                'niceToHave',
                'learningOrder',
                'bridgeProjects',
              ],
            },
          },
        })
      );

      const parsed = parseJsonSafe(interaction.output_text, null);
      if (!parsed) {
        res.status(502).json({ error: 'Received empty skill gap output from Gemini.' });
        return;
      }
      res.json(parsed);
    } catch (err) {
      const info = getErrorInfo(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  // 5. AI Mock Interview Evaluator
  router.post('/ai/mock-interview/evaluate', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured yet. Add your Google AI Studio key in Settings > Secrets (or Vercel Environment Variables) to use AI Mock Interview grading.',
      });
      return;
    }

    const trackLabel = clampString(req.body?.trackLabel, 80, 'Software Engineering');
    const question = clampString(req.body?.question, 600, '');
    const answer = clampString(req.body?.answer, 4000, '');
    const targetCompany = clampString(req.body?.targetCompany, 80, 'Product Tech');
    const timeSpentSeconds = Math.max(0, Number(req.body?.timeSpentSeconds) || 0);

    if (!question || answer.length < 15) {
      res.status(400).json({
        error: 'Please write a meaningful answer (at least 15 characters) before requesting AI evaluation.',
      });
      return;
    }

    try {
      const interaction = await runWithRetry(() =>
        ai.interactions.create({
          model: MODEL_ID,
          store: false,
          generation_config: { thinking_level: 'low' },
          system_instruction:
            'You are a strict yet constructive campus placement interviewer at a top product engineering company. Evaluate the student answer for technical accuracy, structure (STAR / tradeoff reasoning), and clarity using a 0 to 10 integer scale for all scores, then suggest a realistic follow-up probe.',
          input: `Track: ${trackLabel} (${targetCompany})
Time Taken: ${timeSpentSeconds}s
Interview Question:
${question}

Candidate Answer:
${answer}`,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                overallScore: { type: 'integer', description: 'Integer score from 0 to 10.' },
                verdict: { type: 'string' },
                clarityScore: { type: 'integer', description: 'Integer score from 0 to 10.' },
                depthScore: { type: 'integer', description: 'Integer score from 0 to 10.' },
                structureScore: { type: 'integer', description: 'Integer score from 0 to 10.' },
                strengths: { type: 'array', items: { type: 'string' } },
                improvements: { type: 'array', items: { type: 'string' } },
                modelAnswerOutline: { type: 'string' },
                followUpQuestion: { type: 'string' },
              },
              required: [
                'overallScore',
                'verdict',
                'clarityScore',
                'depthScore',
                'structureScore',
                'strengths',
                'improvements',
                'modelAnswerOutline',
                'followUpQuestion',
              ],
            },
          },
        })
      );

      const parsed = parseJsonSafe<{
        overallScore: number;
        verdict: string;
        clarityScore: number;
        depthScore: number;
        structureScore: number;
        strengths: string[];
        improvements: string[];
        modelAnswerOutline: string;
        followUpQuestion: string;
      } | null>(interaction.output_text, null);
      if (!parsed) {
        res.status(502).json({ error: 'Received empty mock interview feedback from Gemini.' });
        return;
      }
      const normTen = (v: number) =>
        Math.min(10, Math.max(0, Math.round(v > 10 ? v / 10 : v)));
      res.json({
        ...parsed,
        overallScore: normTen(parsed.overallScore),
        clarityScore: normTen(parsed.clarityScore),
        depthScore: normTen(parsed.depthScore),
        structureScore: normTen(parsed.structureScore),
      });
    } catch (err) {
      const info = getErrorInfo(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  // 6. Placement Tracker AI Round Prep
  router.post('/ai/tracker/prep-plan', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured yet. Add your Google AI Studio key in Settings > Secrets (or Vercel Environment Variables) to generate round-specific prep.',
      });
      return;
    }

    const company = clampString(req.body?.company, 80, 'Target Company');
    const role = clampString(req.body?.role, 100, 'Software Engineer');
    const stage = clampString(req.body?.stage, 40, 'OA / Coding');
    const skills = clampStringArray(req.body?.skills, 15, 40);
    const notes = clampString(req.body?.notes, 400, '');

    try {
      const interaction = await runWithRetry(() =>
        ai.interactions.create({
          model: MODEL_ID,
          store: false,
          generation_config: { thinking_level: 'low' },
          system_instruction:
            'You are a placement cell coach helping a student prepare specifically for their upcoming interview/assessment stage.',
          input: `Generate a focused next-round prep brief:
- Company: ${company}
- Role: ${role}
- Current Pipeline Stage: ${stage}
- Core Skills: ${skills.join(', ') || 'General CS fundamentals'}
- Candidate Notes: ${notes || 'None'}`,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                focusSummary: { type: 'string' },
                checklist: { type: 'array', items: { type: 'string' } },
                likelyQuestions: { type: 'array', items: { type: 'string' } },
              },
              required: ['focusSummary', 'checklist', 'likelyQuestions'],
            },
          },
        })
      );

      const parsed = parseJsonSafe(interaction.output_text, null);
      if (!parsed) {
        res.status(502).json({ error: 'Received empty prep brief from Gemini.' });
        return;
      }
      res.json(parsed);
    } catch (err) {
      const info = getErrorInfo(err);
      res.status(info.status).json({ error: info.message });
    }
  });

  return router;
}
