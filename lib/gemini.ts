import { GoogleGenAI } from '@google/genai';
import zlib from 'node:zlib';

const GEMINI_MODEL = 'gemini-2.5-flash';

export function isGeminiConfigured(): boolean {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  return Boolean(key) && key !== 'MY_GEMINI_API_KEY' && key.length > 12;
}

function getGeminiClient(): GoogleGenAI | null {
  if (!isGeminiConfigured()) return null;
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY!.trim() });
}

/**
 * Extracts readable text from a base64-encoded digital PDF using built-in zlib
 * for FlateDecode content streams and PDF literal text operators.
 * Returns isScanned=true if almost no selectable text is present.
 */
export function extractTextFromPdfBase64(base64Data: string): {
  text: string;
  isScanned: boolean;
  pageEstimate: number;
} {
  const buffer = Buffer.from(base64Data, 'base64');
  const rawLatin1 = buffer.toString('latin1');
  if (!rawLatin1.startsWith('%PDF')) {
    throw new Error('Uploaded file is not a valid PDF document.');
  }

  const pageMatches = rawLatin1.match(/\/Type\s*\/Page\b/g);
  const pageEstimate = pageMatches ? pageMatches.length : 1;

  const collected: string[] = [];

  const collectLiterals = (source: string) => {
    const regex = /\(([^()\\]{2,200})\)/g;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(source)) !== null) {
      const cleaned = m[1]
        .replace(/\\n/g, ' ')
        .replace(/\\r/g, ' ')
        .replace(/\\t/g, ' ')
        .replace(/[^\x20-\x7E]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (cleaned.length >= 2 && /[a-zA-Z]/.test(cleaned)) {
        collected.push(cleaned);
      }
    }
  };

  // Extract from compressed FlateDecode streams
  let searchPos = 0;
  while (searchPos < buffer.length) {
    const streamIdx = buffer.indexOf('stream', searchPos);
    if (streamIdx === -1) break;
    let dataStart = streamIdx + 6;
    if (buffer[dataStart] === 0x0d && buffer[dataStart + 1] === 0x0a) dataStart += 2;
    else if (buffer[dataStart] === 0x0a || buffer[dataStart] === 0x0d) dataStart += 1;

    const endIdx = buffer.indexOf('endstream', dataStart);
    if (endIdx === -1) break;

    const slice = buffer.subarray(dataStart, endIdx);
    try {
      const inflated = zlib.inflateSync(slice).toString('latin1');
      collectLiterals(inflated);
    } catch {
      // Some streams are uncompressed or non-FlateDecode
      collectLiterals(slice.toString('latin1'));
    }
    searchPos = endIdx + 9;
  }

  // Also scan uncompressed text blocks outside streams
  if (collected.length < 10) {
    collectLiterals(rawLatin1);
  }

  const joined = collected.join(' ').replace(/\s+/g, ' ').trim();
  const alphaChars = (joined.match(/[a-zA-Z]/g) || []).length;
  const isScanned = alphaChars < 45;

  return {
    text: joined.slice(0, 15000),
    isScanned,
    pageEstimate,
  };
}

const STOP_WORDS = new Set([
  'an', 'as', 'at', 'be', 'by', 'do', 'if', 'in', 'is', 'it', 'of', 'on', 'or', 'to', 'up', 'we',
  'about', 'above', 'across', 'after', 'again', 'against', 'along', 'among', 'and',
  'another', 'any', 'are', 'around', 'because', 'been', 'before', 'being', 'below',
  'between', 'both', 'build', 'building', 'candidate', 'candidates', 'clean', 'code',
  'collaborate', 'company', 'computer', 'degree', 'design', 'develop', 'developer',
  'development', 'engineer', 'engineering', 'experience', 'following', 'for', 'from',
  'good', 'have', 'help', 'hiring', 'including', 'into', 'join', 'knowledge', 'looking',
  'more', 'most', 'must', 'need', 'our', 'over', 'plus', 'position', 'preferred',
  'product', 'projects', 'required', 'requirements', 'responsibilities', 'role',
  'science', 'should', 'skills', 'software', 'solid', 'strong', 'student', 'students',
  'systems', 'team', 'teams', 'technical', 'technologies', 'that', 'their', 'them',
  'then', 'there', 'these', 'they', 'this', 'those', 'through', 'tools', 'understanding',
  'using', 'what', 'when', 'where', 'which', 'while', 'will', 'with', 'work', 'working',
  'would', 'years', 'your',
]);

export const ROLE_KEYWORD_MAP: Record<string, { label: string; keywords: string[] }> = {
  fullstack: {
    label: 'Full-Stack Product Engineer',
    keywords: ['react', 'typescript', 'next.js', 'node', 'postgresql', 'sql', 'tailwind', 'rest', 'git', 'testing', 'docker'],
  },
  backend: {
    label: 'Associate Backend Engineer',
    keywords: ['go', 'java', 'node', 'postgresql', 'sql', 'redis', 'docker', 'kubernetes', 'kafka', 'rest', 'api', 'indexing'],
  },
  aiml: {
    label: 'Applied AI / ML Engineer',
    keywords: ['python', 'pytorch', 'scikit', 'fastapi', 'rag', 'embeddings', 'vector', 'evaluation', 'sql', 'docker', 'llm'],
  },
  analytics: {
    label: 'Product Data & Quant Analyst',
    keywords: ['sql', 'python', 'pandas', 'statistics', 'a/b', 'cohort', 'regression', 'excel', 'dashboard', 'forecasting'],
  },
};

export function extractKeywords(text: string, limit = 18): string[] {
  if (!text.trim()) return [];
  const matches = text.toLowerCase().match(/[a-z0-9+#./-]{2,}/g) || [];
  const counts = new Map<string, number>();
  for (const token of matches) {
    const clean = token.replace(/^[./-]+|[./-]+$/g, '');
    if (clean.length < 2 || /^\d+$/.test(clean) || STOP_WORDS.has(clean)) continue;
    counts.set(clean, (counts.get(clean) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word);
}

export interface AtsAnalysisOutput {
  mode: 'gemini' | 'heuristic';
  score: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
  jdMatched: string[];
  jdMissing: string[];
  suggestedActionVerbs: string[];
  recommendedSkills: string[];
  bulletRewrites: { original: string; improved: string; reason: string }[];
}

export function buildHeuristicAtsAnalysis(
  resumeText: string,
  targetRoleKey: string,
  jobDescription = ''
): AtsAnalysisOutput {
  const text = resumeText.trim();
  const lower = text.toLowerCase();
  const roleCfg = ROLE_KEYWORD_MAP[targetRoleKey] || ROLE_KEYWORD_MAP.fullstack;

  const matchedKeywords = roleCfg.keywords.filter((kw) => lower.includes(kw));
  const missingKeywords = roleCfg.keywords.filter((kw) => !lower.includes(kw));

  const hasContact = /@|github\.com|linkedin\.com/i.test(text);
  const hasEducation = /b\.tech|b\.e|cgpa|university|college|education|bachelor/i.test(text);
  const hasExperienceOrProjects = /experience|project|intern|built|designed|reduced|shipped/i.test(text);
  const metricMatches = text.match(/\b\d+(\.\d+)?(%|x|ms|s|\+|k|lpa|users|students)\b/gi) || [];
  const actionVerbs = [
    'built', 'reduced', 'designed', 'implemented', 'optimized', 'cut', 'shipped',
    'automated', 'improved', 'engineered', 'architected', 'indexed',
  ];
  const matchedVerbs = actionVerbs.filter((v) => lower.includes(v));
  const suggestedActionVerbs = actionVerbs.filter((v) => !lower.includes(v)).slice(0, 6);

  const jdKeywords = extractKeywords(jobDescription, 18);
  const jdMatched = jdKeywords.filter((kw) => lower.includes(kw));
  const jdMissing = jdKeywords.filter((kw) => !lower.includes(kw));

  const baseKwRatio = matchedKeywords.length / roleCfg.keywords.length;
  const jdRatio = jdKeywords.length > 0 ? jdMatched.length / jdKeywords.length : baseKwRatio;
  const blendedKwRatio = jdKeywords.length > 0 ? baseKwRatio * 0.45 + jdRatio * 0.55 : baseKwRatio;

  const structurePts =
    (hasContact ? 10 : 0) + (hasEducation ? 10 : 0) + (hasExperienceOrProjects ? 15 : 0);
  const metricPts = Math.min(25, metricMatches.length * 5);
  const verbPts = Math.min(15, matchedVerbs.length * 3);
  const kwPts = Math.round(blendedKwRatio * 25);
  const score = text.length < 40 ? 0 : Math.min(100, structurePts + metricPts + verbPts + kwPts);

  const strengths: string[] = [];
  const weaknesses: string[] = [];

  if (hasContact) strengths.push('Includes reachable contact details and developer links.');
  else weaknesses.push('Missing email, GitHub, or LinkedIn header links.');

  if (hasEducation) strengths.push('Clearly states academic degree and education section.');
  else weaknesses.push('Education section or CGPA/graduation year is unclear.');

  if (metricMatches.length >= 3) {
    strengths.push(`Strong quantification with ${metricMatches.length} measurable metrics.`);
  } else {
    weaknesses.push('Too few quantified outcomes (aim for latency, %, or scale numbers in 3+ bullets).');
  }

  if (matchedVerbs.length >= 4) {
    strengths.push('Uses concrete engineering action verbs.');
  } else {
    weaknesses.push('Replace passive phrasing ("worked on", "made") with ownership verbs.');
  }

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 18);
  const bulletLines = lines.filter(
    (l) => /^[-•*]/.test(l) || /\b(made|worked|helped|did|responsible|built)\b/i.test(l)
  );
  const weakLines = bulletLines.filter(
    (l) => !/\b\d+(\.\d+)?(%|x|ms|s|\+|k|lpa)\b/i.test(l) || /\b(made|worked on|helped|responsible for)\b/i.test(l)
  );

  const bulletRewrites = (weakLines.length > 0 ? weakLines : bulletLines).slice(0, 3).map((line) => {
    const clean = line.replace(/^[-•*]\s*/, '');
    let improved = clean;
    if (/worked on/i.test(improved)) improved = improved.replace(/worked on/i, 'Engineered and shipped');
    else if (/made/i.test(improved)) improved = improved.replace(/made/i, 'Built and deployed');
    else if (/helped/i.test(improved)) improved = improved.replace(/helped/i, 'Collaborated to optimize');
    else improved = `Architected ${improved.charAt(0).toLowerCase()}${improved.slice(1)}`;

    if (!/\d/.test(improved)) {
      improved = `${improved.replace(/\.$/, '')}, reducing manual latency by [X]% across [N]+ active workflows.`;
    }
    return {
      original: clean,
      improved,
      reason: 'Starts with an ownership verb and structures measurable engineering impact.',
    };
  });

  const recommendedSkills = [...new Set([...jdMissing.slice(0, 4), ...missingKeywords.slice(0, 4)])].slice(0, 6);

  return {
    mode: 'heuristic',
    score,
    summary: jobDescription.trim()
      ? `Scored ${score}/100 for ${roleCfg.label}, matching ${jdMatched.length}/${jdKeywords.length || 1} job-description keywords.`
      : `Scored ${score}/100 for ${roleCfg.label} (${matchedKeywords.length}/${roleCfg.keywords.length} role keywords covered).`,
    strengths,
    weaknesses,
    matchedKeywords,
    missingKeywords,
    jdMatched,
    jdMissing,
    suggestedActionVerbs,
    recommendedSkills,
    bulletRewrites,
  };
}

export async function analyzeResumeWithAi(
  resumeText: string,
  targetRoleKey: string,
  jobDescription = ''
): Promise<AtsAnalysisOutput> {
  const heuristic = buildHeuristicAtsAnalysis(resumeText, targetRoleKey, jobDescription);
  const ai = getGeminiClient();
  if (!ai) return heuristic;

  const roleCfg = ROLE_KEYWORD_MAP[targetRoleKey] || ROLE_KEYWORD_MAP.fullstack;

  try {
    const prompt = [
      'You are an experienced technical recruiter and ATS evaluation engine.',
      `Target Role: ${roleCfg.label}`,
      jobDescription ? `Job Description:\n${jobDescription.slice(0, 4000)}` : '',
      `Candidate Resume:\n${resumeText.slice(0, 8000)}`,
      `Respond ONLY with valid JSON matching these keys:`,
      `{
        "score": integer 0-100,
        "summary": "1-2 sentence assessment",
        "strengths": ["2-4 concrete strengths"],
        "weaknesses": ["2-4 concrete weaknesses"],
        "missingKeywords": ["missing role keywords"],
        "jdMatched": ["keywords from JD present in resume"],
        "jdMissing": ["keywords from JD missing in resume"],
        "suggestedActionVerbs": ["5 strong verbs to adopt"],
        "recommendedSkills": ["4-6 skills to build next"],
        "bulletRewrites": [{"original": "...", "improved": "...", "reason": "..."}]
      }`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      mode: 'gemini',
      score:
        typeof parsed.score === 'number'
          ? Math.max(0, Math.min(100, Math.round(parsed.score)))
          : heuristic.score,
      summary: typeof parsed.summary === 'string' ? parsed.summary : heuristic.summary,
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : heuristic.strengths,
      weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses : heuristic.weaknesses,
      matchedKeywords: heuristic.matchedKeywords,
      missingKeywords: Array.isArray(parsed.missingKeywords)
        ? parsed.missingKeywords
        : heuristic.missingKeywords,
      jdMatched: Array.isArray(parsed.jdMatched) ? parsed.jdMatched : heuristic.jdMatched,
      jdMissing: Array.isArray(parsed.jdMissing) ? parsed.jdMissing : heuristic.jdMissing,
      suggestedActionVerbs: Array.isArray(parsed.suggestedActionVerbs)
        ? parsed.suggestedActionVerbs
        : heuristic.suggestedActionVerbs,
      recommendedSkills: Array.isArray(parsed.recommendedSkills)
        ? parsed.recommendedSkills
        : heuristic.recommendedSkills,
      bulletRewrites: Array.isArray(parsed.bulletRewrites)
        ? parsed.bulletRewrites
        : heuristic.bulletRewrites,
    };
  } catch {
    return heuristic;
  }
}

export interface InterviewFeedbackOutput {
  mode: 'gemini' | 'heuristic';
  score: number;
  verdict: string;
  coveredSignals: string[];
  missedSignals: string[];
  coachingTip: string;
  suggestedOpening: string;
}

export async function evaluateInterviewWithAi(params: {
  question: string;
  companyTag: string;
  trackLabel: string;
  keySignals: string[];
  sampleOutline: string;
  userNotes: string;
}): Promise<InterviewFeedbackOutput> {
  const notesLower = params.userNotes.toLowerCase();
  const noteTokens = new Set(notesLower.match(/[a-z0-9+#/-]{3,}/g) || []);
  const coveredSignals: string[] = [];
  const missedSignals: string[] = [];

  for (const signal of params.keySignals) {
    const words = (signal.toLowerCase().match(/[a-z0-9+#/-]{4,}/g) || []).filter(
      (w) => !STOP_WORDS.has(w)
    );
    const hits = words.filter((w) => notesLower.includes(w) || noteTokens.has(w));
    if (hits.length >= Math.max(1, Math.ceil(words.length * 0.25))) {
      coveredSignals.push(signal);
    } else {
      missedSignals.push(signal);
    }
  }

  const ratio = params.keySignals.length > 0 ? coveredSignals.length / params.keySignals.length : 0;
  const wordCount = params.userNotes.trim().split(/\s+/).filter(Boolean).length;
  const depthBonus = wordCount >= 35 ? 15 : wordCount >= 18 ? 8 : 0;
  const fallbackScore = Math.min(100, Math.round(ratio * 85) + depthBonus);

  const fallback: InterviewFeedbackOutput = {
    mode: 'heuristic',
    score: fallbackScore,
    verdict:
      fallbackScore >= 75
        ? 'Strong Coverage'
        : fallbackScore >= 45
        ? 'Partial — Add Edge Cases'
        : 'Needs Structure',
    coveredSignals,
    missedSignals,
    coachingTip:
      missedSignals.length > 0
        ? `Explicitly cover "${missedSignals[0]}" and discuss complexity or failure trade-offs.`
        : 'Solid signal coverage! Rehearse delivering your opening summary in under 25 seconds.',
    suggestedOpening: params.sampleOutline,
  };

  const ai = getGeminiClient();
  if (!ai) return fallback;

  try {
    const prompt = [
      'You are a technical interviewer coaching a campus candidate.',
      `Track: ${params.trackLabel} | Company Round: ${params.companyTag}`,
      `Question: ${params.question}`,
      `Expected Signals:\n${params.keySignals.map((s, i) => `${i + 1}. ${s}`).join('\n')}`,
      `Candidate Notes:\n${params.userNotes.slice(0, 3500)}`,
      `Respond ONLY with valid JSON:`,
      `{
        "score": integer 0-100,
        "verdict": "2-4 word status",
        "coveredSignals": ["covered signals"],
        "missedSignals": ["missed signals"],
        "coachingTip": "one concise actionable improvement",
        "suggestedOpening": "crisp 2-sentence spoken opening"
      }`,
    ].join('\n\n');

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      mode: 'gemini',
      score:
        typeof parsed.score === 'number'
          ? Math.max(0, Math.min(100, Math.round(parsed.score)))
          : fallback.score,
      verdict: typeof parsed.verdict === 'string' ? parsed.verdict : fallback.verdict,
      coveredSignals: Array.isArray(parsed.coveredSignals)
        ? parsed.coveredSignals
        : fallback.coveredSignals,
      missedSignals: Array.isArray(parsed.missedSignals)
        ? parsed.missedSignals
        : fallback.missedSignals,
      coachingTip: typeof parsed.coachingTip === 'string' ? parsed.coachingTip : fallback.coachingTip,
      suggestedOpening:
        typeof parsed.suggestedOpening === 'string'
          ? parsed.suggestedOpening
          : fallback.suggestedOpening,
    };
  } catch {
    return fallback;
  }
}

export async function generateCareerAdviceWithAi(params: {
  trackTitle: string;
  trackSummary: string;
  cgpa?: number;
  skills?: string[];
}): Promise<{ mode: 'gemini' | 'heuristic'; personalizedTip: string; focusNext: string[] }> {
  const fallback = {
    mode: 'heuristic' as const,
    personalizedTip: `Focus on shipping 1 measurable ${params.trackTitle} project with documented benchmarks and aligning your resume bullets to target drives.`,
    focusNext: [
      'Complete at least 80% of Core skills in Skill Intelligence',
      'Publish a live deployed project with clear README metrics',
      'Run your draft through the ATS Analyzer against 2 target JDs',
    ],
  };

  const ai = getGeminiClient();
  if (!ai) return fallback;

  try {
    const prompt = [
      'Give concise, practical placement guidance for a student.',
      `Recommended Track: ${params.trackTitle}`,
      `Track Summary: ${params.trackSummary}`,
      params.cgpa ? `Student CGPA: ${params.cgpa}` : '',
      params.skills?.length ? `Checked Skills: ${params.skills.join(', ')}` : '',
      `Return valid JSON: { "personalizedTip": "2-sentence tailored advice", "focusNext": ["3 concrete action items"] }`,
    ]
      .filter(Boolean)
      .join('\n');

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });
    const parsed = JSON.parse(response.text || '{}');
    return {
      mode: 'gemini',
      personalizedTip:
        typeof parsed.personalizedTip === 'string'
          ? parsed.personalizedTip
          : fallback.personalizedTip,
      focusNext: Array.isArray(parsed.focusNext) ? parsed.focusNext : fallback.focusNext,
    };
  } catch {
    return fallback;
  }
}
