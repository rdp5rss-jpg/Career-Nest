import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  FileCheck2,
  Loader2,
  Radar,
  RotateCcw,
  Scale,
  Sparkles,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  CAREER_TRACKS,
  QUIZ_QUESTIONS,
  SKILL_MATRICES,
  SURVIVAL_PREVIEWS,
} from '../data/careerData';
import { ToolAfterBanner, ToolOverviewHeader } from '../components/ToolOverviewBlocks';
import { ApiError, api } from '../services/api';
import type {
  AtsAnalysisResult,
  AuthUser,
  CareerTrackId,
  JobListing,
  PageRoute,
  QuizResultRecord,
  StudentProject,
  SurvivalCalcId,
  ToolTabId,
} from '../types';

interface ToolsPageProps {
  activeTab: ToolTabId;
  activeCalc: SurvivalCalcId;
  hasWorkspaceNavigation: boolean;
  onSelectTab: (tab: ToolTabId) => void;
  onSelectCalc: (calc: SurvivalCalcId) => void;
  projects: StudentProject[];
  jobs: JobListing[];
  onExploreProject: (project: StudentProject) => void;
  onInspectJob: (job: JobListing) => void;
  onNavigate: (page: PageRoute) => void;
  currentUser?: AuthUser | null;
  studentName?: string | null;
  userCgpa: number;
  onChangeUserCgpa: (cgpa: number) => void;
  onNotify?: (msg: string, tone?: 'success' | 'error' | 'info') => void;
}

const TOOL_TABS: {
  id: ToolTabId;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'quiz', label: 'Career Quiz', desc: '5-step track & roadmap', icon: Compass },
  { id: 'survival-kit', label: 'Survival Kit', desc: '6 campus calculators', icon: Calculator },
  { id: 'ats', label: 'ATS Analyzer', desc: 'Resume keyword audit', icon: FileCheck2 },
  { id: 'skills', label: 'Skill Intelligence', desc: 'Role readiness matrix', icon: Radar },
  { id: 'ctc', label: 'CTC Comparator', desc: 'In-hand vs city rent', icon: Scale },
];

const SAMPLE_STRONG_RESUME = `AARAV SHARMA
Bengaluru, IN | aarav.sharma@campus.edu | github.com/aarav-s | linkedin.com/in/aarav-s

EDUCATION
B.Tech Computer Science & Engineering, NIT Surathkal — CGPA: 8.64 / 10.0 (2022–2026)

EXPERIENCE
Software Engineering Intern, Kinetix Cloud (May 2025 – Jul 2025)
- Reduced webhook ingestion p95 latency by 38% (410ms to 254ms) by batching PostgreSQL writes in Go.
- Built automated idempotency integration tests covering 14 billing retry edge cases in Docker CI.

PROJECTS
SplitFlow: Hostel Expense Ledger | Next.js, TypeScript, React, MongoDB, Tailwind
- Reduced monthly roommate transfers by 74% using a greedy cash-flow algorithm across 180+ campus users.
- Designed accessible REST APIs and cut average settlement time under 12 hours.

SKILLS
TypeScript, React, Next.js, Node.js, PostgreSQL, Docker, REST APIs, Git`;

const SAMPLE_WEAK_RESUME = `RAHUL VERMA
rahul@email.com

OBJECTIVE
Looking for a challenging software developer position where I can utilize my skills and grow.

EDUCATION
B.Tech Engineering, 2026

PROJECTS
College Website
- Made a website using HTML and CSS for college festival.
- Worked on frontend and backend tasks with team members.

SKILLS
C, HTML, CSS, MS Word, Teamwork, Hardworking`;

const ROLE_KEYWORDS: Record<CareerTrackId, { label: string; keywords: string[] }> = {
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

interface AtsDeepReview {
  mode: 'gemini' | 'heuristic';
  summary: string;
  strengths: string[];
  bulletRewrites: { original: string; improved: string; reason: string }[];
  jdMatched: string[];
  jdMissing: string[];
}

function extractReadablePdfText(bytes: Uint8Array): string {
  const raw = new TextDecoder('latin1').decode(bytes);
  const chunks: string[] = [];
  const parenRegex = /\(([^()\\]{3,160})\)/g;
  let match: RegExpExecArray | null;
  while ((match = parenRegex.exec(raw)) !== null) {
    const cleaned = match[1].replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim();
    if (cleaned.length >= 3 && /[a-zA-Z]{2,}/.test(cleaned)) {
      chunks.push(cleaned);
    }
  }
  return chunks.join(' ');
}

const SKILL_MATCH_KEYWORDS: Record<string, string[]> = {
  'fs-react': ['react', 'hooks', 'jsx', 'tsx'],
  'fs-ts': ['typescript', 'ts'],
  'fs-a11y': ['accessibility', 'wcag', 'aria', 'semantic'],
  'fs-perf': ['lighthouse', 'profiling', 'lazy', 'code splitting', 'web vitals'],
  'fs-rest': ['rest', 'api', 'openapi', 'express', 'fastapi'],
  'fs-sql': ['postgresql', 'postgres', 'sql', 'mysql', 'index'],
  'fs-auth': ['jwt', 'oauth', 'session', 'rbac', 'auth'],
  'fs-test': ['playwright', 'jest', 'vitest', 'cypress', 'testing'],
  'be-lang': ['golang', ' go ', 'java', 'node.js', 'node', 'concurrency'],
  'be-dsa': ['data structures', 'algorithms', 'dsa', 'leetcode', 'graph'],
  'be-lld': ['oop', 'object-oriented', 'design patterns', 'lld'],
  'be-pg': ['postgresql', 'postgres', 'sql', 'transactions', 'acid', 'explain'],
  'be-redis': ['redis', 'cache', 'rate limit'],
  'be-docker': ['docker', 'ci/cd', 'github actions', 'kubernetes'],
  'be-kafka': ['kafka', 'rabbitmq', 'queue', 'pub/sub'],
  'ai-py': ['python', 'asyncio', 'fastapi'],
  'ai-pt': ['pytorch', 'scikit', 'tensorflow', 'ml'],
  'ai-rag': ['rag', 'bm25', 'embeddings', 'retrieval', 'langchain', 'gemini'],
  'ai-eval': ['precision', 'recall', 'f1', 'evaluation', 'benchmark', 'auc'],
  'ai-api': ['fastapi', 'pydantic', 'uvicorn'],
  'ai-vec': ['pgvector', 'qdrant', 'pinecone', 'faiss', 'vector'],
  'ai-obs': ['latency', 'p95', 'token', 'cost'],
  'da-sql': ['sql', 'cte', 'window', 'snowflake', 'bigquery'],
  'da-py': ['pandas', 'numpy', 'python'],
  'da-stats': ['statistics', 'hypothesis', 'p-value', 'regression'],
  'da-cohort': ['cohort', 'retention', 'funnel', 'power bi', 'tableau'],
  'da-ab': ['a/b', 'experiment', 'lift'],
  'da-ml': ['scikit', 'logistic', 'forecasting', 'clustering'],
};

const SKILL_STUDY_RESOURCES: Record<string, { resource: string; url: string }> = {
  'fs-react': { resource: 'React Docs — Learn State & Hooks', url: 'https://react.dev/learn' },
  'fs-ts': { resource: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html' },
  'fs-a11y': { resource: 'web.dev Accessibility Fundamentals', url: 'https://web.dev/learn/accessibility' },
  'fs-perf': { resource: 'web.dev Core Web Vitals Guide', url: 'https://web.dev/explore/learn-core-web-vitals' },
  'fs-rest': { resource: 'MDN HTTP & REST Overview', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP' },
  'fs-sql': { resource: 'PostgreSQL Tutorial — Indexes & Joins', url: 'https://www.postgresqltutorial.com/' },
  'fs-auth': { resource: 'OWASP Authentication Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html' },
  'fs-test': { resource: 'Playwright Getting Started', url: 'https://playwright.dev/docs/intro' },
  'be-lang': { resource: 'Go by Example / Concurrency Patterns', url: 'https://gobyexample.com/' },
  'be-dsa': { resource: 'NeetCode Roadmap (DSA Practice)', url: 'https://neetcode.io/roadmap' },
  'be-lld': { resource: 'Refactoring Guru — Design Patterns', url: 'https://refactoring.guru/design-patterns' },
  'be-pg': { resource: 'Use The Index, Luke (SQL Tuning)', url: 'https://use-the-index-luke.com/' },
  'be-redis': { resource: 'Redis University Docs', url: 'https://redis.io/docs/latest/' },
  'be-docker': { resource: 'Docker Curriculum', url: 'https://docker-curriculum.com/' },
  'be-kafka': { resource: 'Apache Kafka Quickstart', url: 'https://kafka.apache.org/quickstart' },
  'ai-py': { resource: 'Real Python — Async IO & Typing', url: 'https://realpython.com/' },
  'ai-pt': { resource: 'PyTorch Official Tutorials', url: 'https://pytorch.org/tutorials/' },
  'ai-rag': { resource: 'Google Gemini API Cookbook', url: 'https://ai.google.dev/gemini-api/docs' },
  'ai-eval': { resource: 'Scikit-Learn Model Evaluation', url: 'https://scikit-learn.org/stable/modules/model_evaluation.html' },
  'ai-api': { resource: 'FastAPI Official Tutorial', url: 'https://fastapi.tiangolo.com/tutorial/' },
  'ai-vec': { resource: 'Qdrant Vector Search Guide', url: 'https://qdrant.tech/documentation/' },
  'ai-obs': { resource: 'OpenTelemetry Python Docs', url: 'https://opentelemetry.io/docs/languages/python/' },
  'da-sql': { resource: 'Mode SQL Tutorial (Window Functions)', url: 'https://mode.com/sql-tutorial' },
  'da-py': { resource: 'Pandas User Guide', url: 'https://pandas.pydata.org/docs/user_guide/index.html' },
  'da-stats': { resource: 'StatQuest Visual Statistics', url: 'https://statquest.org/' },
  'da-cohort': { resource: 'Cohort & Retention Metrics Guide', url: 'https://www.geeksforgeeks.org/cohort-analysis/' },
  'da-ab': { resource: 'Evan Miller A/B Testing Guide', url: 'https://www.evanmiller.org/how-not-to-run-an-ab-test.html' },
  'da-ml': { resource: 'Scikit-Learn Supervised Learning', url: 'https://scikit-learn.org/stable/supervised_learning.html' },
};

function estimateMonthlyInHand(ctcLpa: number, variablePct: number, flatPf: boolean) {
  const annualGross = Math.max(0, ctcLpa) * 100000;
  const fixedAnnual = annualGross * (1 - variablePct / 100);
  const pfAnnual = flatPf ? 1800 * 12 : Math.min(fixedAnnual * 0.5 * 0.12, 72000);
  const taxable = Math.max(0, fixedAnnual - 75000); // New tax regime std deduction

  // Simplified FY25-26 New Regime slabs
  let tax = 0;
  if (taxable > 1200000) {
    const s1 = Math.min(Math.max(taxable - 400000, 0), 400000) * 0.05;
    const s2 = Math.min(Math.max(taxable - 800000, 0), 400000) * 0.1;
    const s3 = Math.min(Math.max(taxable - 1200000, 0), 400000) * 0.15;
    const s4 = Math.min(Math.max(taxable - 1600000, 0), 400000) * 0.2;
    const s5 = Math.max(taxable - 2000000, 0) * 0.3;
    tax = (s1 + s2 + s3 + s4 + s5) * 1.04;
  }

  const netAnnualFixed = Math.max(0, fixedAnnual - pfAnnual - tax);
  return {
    monthlyInHand: Math.round(netAnnualFixed / 12),
    annualTax: Math.round(tax),
    annualPf: Math.round(pfAnnual),
    fixedAnnual: Math.round(fixedAnnual),
  };
}

export const ToolsPage: React.FC<ToolsPageProps> = ({
  activeTab,
  activeCalc,
  hasWorkspaceNavigation,
  onSelectTab,
  onSelectCalc,
  projects,
  jobs,
  onExploreProject,
  onInspectJob,
  onNavigate,
  currentUser,
  studentName,
  userCgpa,
  onChangeUserCgpa,
  onNotify,
}) => {
  const scrollToWorkspace = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  const storageKey = currentUser?.id
    ? `careernest_user_${currentUser.id}`
    : 'careernest_guest';
  // === 1. QUIZ STATE ===
  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(`${storageKey}_quiz_answers`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [quizCompleted, setQuizCompleted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(`${storageKey}_quiz_done`) === 'true';
    } catch {
      return false;
    }
  });
  const [quizHistory, setQuizHistory] = useState<QuizResultRecord[]>([]);
  const [aiCareerAdvice, setAiCareerAdvice] = useState<{
    mode: 'gemini' | 'heuristic';
    personalizedTip: string;
    focusNext: string[];
  } | null>(null);

  useEffect(() => {
    if (!currentUser) {
      setQuizHistory([]);
      return;
    }
    api.student.getQuizHistory().then((res) => setQuizHistory(res.results)).catch((err) => {
      onNotify?.(
        err instanceof ApiError ? err.message : 'Could not load career discovery history.',
        'error'
      );
    });
  }, [currentUser, onNotify]);

  useEffect(() => {
    try {
      localStorage.setItem(`${storageKey}_quiz_answers`, JSON.stringify(quizAnswers));
      localStorage.setItem(`${storageKey}_quiz_done`, String(quizCompleted));
    } catch {
      // ignore storage errors
    }
  }, [quizAnswers, quizCompleted, storageKey]);

  const quizScoring = useMemo(() => {
    const scores: Record<CareerTrackId, number> = {
      fullstack: 0,
      aiml: 0,
      backend: 0,
      analytics: 0,
    };
    QUIZ_QUESTIONS.forEach((q) => {
      const pickedId = quizAnswers[q.id];
      const opt = q.options.find((o) => o.id === pickedId);
      if (opt) {
        (Object.keys(opt.trackWeights) as CareerTrackId[]).forEach((t) => {
          scores[t] += opt.trackWeights[t];
        });
      }
    });
    const sorted = (Object.keys(scores) as CareerTrackId[]).sort(
      (a, b) => scores[b] - scores[a]
    );
    const topId = sorted[0] || 'fullstack';
    return {
      result: CAREER_TRACKS[topId],
      scores,
      topScore: scores[topId],
    };
  }, [quizAnswers]);
  const quizResult = quizScoring.result;

  const handleAnswerQuiz = async (questionId: string, optionId: string) => {
    const nextAnswers = { ...quizAnswers, [questionId]: optionId };
    setQuizAnswers(nextAnswers);
    if (quizStep < QUIZ_QUESTIONS.length - 1) {
      setQuizStep((s) => s + 1);
      return;
    }

    setQuizCompleted(true);
    const nextScores: Record<CareerTrackId, number> = {
      fullstack: 0,
      aiml: 0,
      backend: 0,
      analytics: 0,
    };
    QUIZ_QUESTIONS.forEach((q) => {
      const opt = q.options.find((o) => o.id === nextAnswers[q.id]);
      if (opt) {
        (Object.keys(opt.trackWeights) as CareerTrackId[]).forEach((t) => {
          nextScores[t] += opt.trackWeights[t];
        });
      }
    });
    const topId = (Object.keys(nextScores) as CareerTrackId[]).sort(
      (a, b) => nextScores[b] - nextScores[a]
    )[0];
    const track = CAREER_TRACKS[topId || 'fullstack'];

    if (currentUser) {
      api.student
        .saveQuizResult({
          answers: nextAnswers,
          recommendedTrack: track.id,
          scores: nextScores,
          topScore: nextScores[track.id],
          trackSummary: track.summary,
        })
        .then((res) => {
          setQuizHistory((prev) => [res.result, ...prev.slice(0, 9)]);
          setAiCareerAdvice({
            mode: 'heuristic',
            personalizedTip: res.result.aiAdvice,
            focusNext: res.focusNext,
          });
        })
        .catch((err) =>
          onNotify?.(
            err instanceof ApiError ? err.message : 'Could not save career discovery results.',
            'error'
          )
        );
    } else {
      api.ai
        .careerRecommendation({
          trackTitle: track.title,
          trackSummary: track.summary,
          cgpa: userCgpa,
        })
        .then((res) => setAiCareerAdvice(res.advice))
        .catch((err) =>
          onNotify?.(
            err instanceof ApiError ? err.message : 'Could not generate career recommendations.',
            'error'
          )
        );
    }
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setQuizStep(0);
    setQuizCompleted(false);
    setAiCareerAdvice(null);
  };

  // === 2. SURVIVAL KIT CALCULATOR STATES ===
  // CGPA
  const [completedCredits, setCompletedCredits] = useState(118);
  const [nextSemCredits, setNextSemCredits] = useState(22);
  const [targetCgpa, setTargetCgpa] = useState(8.5);
  const requiredSgpa = useMemo(() => {
    const totalCredits = completedCredits + nextSemCredits;
    if (nextSemCredits <= 0) return 0;
    const req = (targetCgpa * totalCredits - userCgpa * completedCredits) / nextSemCredits;
    return Number(req.toFixed(2));
  }, [userCgpa, completedCredits, nextSemCredits, targetCgpa]);

  // Attendance
  const [classesAttended, setClassesAttended] = useState(39);
  const [classesConducted, setClassesConducted] = useState(48);
  const [attendanceTarget, setAttendanceTarget] = useState(75);
  const attendanceStats = useMemo(() => {
    const pct = classesConducted > 0 ? (classesAttended / classesConducted) * 100 : 100;
    const reqRatio = attendanceTarget / 100;
    if (pct >= attendanceTarget && reqRatio > 0) {
      const canMiss = Math.max(
        0,
        Math.floor(classesAttended / reqRatio - classesConducted)
      );
      return { pct: pct.toFixed(1), safe: true, count: canMiss };
    } else {
      const denom = Math.max(0.01, 1 - reqRatio);
      const mustAttend = Math.max(
        0,
        Math.ceil((reqRatio * classesConducted - classesAttended) / denom)
      );
      return { pct: pct.toFixed(1), safe: false, count: mustAttend };
    }
  }, [classesAttended, classesConducted, attendanceTarget]);

  // Eligibility
  const [activeBacklogs, setActiveBacklogs] = useState(0);
  const [gradBatch, setGradBatch] = useState(2026);
  const eligibilityMatches = useMemo(() => {
    return jobs.map((job) => ({
      job,
      eligible:
        userCgpa >= job.minCgpa &&
        activeBacklogs <= job.maxBacklogs &&
        job.batches.includes(gradBatch),
    }));
  }, [jobs, userCgpa, activeBacklogs, gradBatch]);

  // Salary in Hand
  const [salCtc, setSalCtc] = useState(9.0);
  const [salVarPct, setSalVarPct] = useState(10);
  const [salFlatPf, setSalFlatPf] = useState(true);
  const salaryBreakdown = useMemo(
    () => estimateMonthlyInHand(salCtc, salVarPct, salFlatPf),
    [salCtc, salVarPct, salFlatPf]
  );

  // Marks Converter
  const [convCgpa, setConvCgpa] = useState(8.54);
  const [univRule, setUnivRule] = useState<'cbse' | 'vtu' | 'mumbai' | 'direct'>('cbse');
  const convertedPercent = useMemo(() => {
    switch (univRule) {
      case 'vtu':
        return Math.max(0, (convCgpa - 0.75) * 10);
      case 'mumbai':
        return convCgpa >= 7 ? 7.4 * convCgpa + 12 : 7.1 * convCgpa + 11;
      case 'direct':
        return convCgpa * 10;
      case 'cbse':
      default:
        return convCgpa * 9.5;
    }
  }, [convCgpa, univRule]);

  // Credits Planner
  const [degreeCreditsReq, setDegreeCreditsReq] = useState(160);
  const [coreEarned, setCoreEarned] = useState(112);
  const [minorTarget, setMinorTarget] = useState(22);
  const [minorEarned, setMinorEarned] = useState(14);
  const [semsLeft, setSemsLeft] = useState(2);

  // === 3. ATS RESUME ANALYZER STATE ===
  const [atsRole, setAtsRole] = useState<CareerTrackId>('fullstack');
  const [atsCheckMode, setAtsCheckMode] = useState<'general' | 'jd'>('general');
  const [jobDescription, setJobDescription] = useState('');
  const [resumeText, setResumeText] = useState(() => {
    try {
      return localStorage.getItem(`${storageKey}_resume_text`) || SAMPLE_STRONG_RESUME;
    } catch {
      return SAMPLE_STRONG_RESUME;
    }
  });
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadWarning, setUploadWarning] = useState<string | null>(null);
  const [extractingPdf, setExtractingPdf] = useState(false);
  const [deepReview, setDeepReview] = useState<AtsAnalysisResult | null>(null);
  const [analyzingDeep, setAnalyzingDeep] = useState(false);
  const [copiedRewriteIdx, setCopiedRewriteIdx] = useState<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(`${storageKey}_resume_text`, resumeText.slice(0, 15000));
    } catch {
      // ignore
    }
  }, [resumeText, storageKey]);

  const handleResumeFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    setUploadWarning(null);
    setDeepReview(null);

    const isPdf = file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf';
    if (!isPdf) {
      try {
        const content = await file.text();
        if (content && content.trim().length > 20 && !content.startsWith('PK')) {
          setResumeText(content.slice(0, 15000));
        } else {
          setUploadWarning(
            'Binary .doc/.docx files cannot be parsed directly in the browser. Please export as digital PDF or .txt, or paste your resume text below.'
          );
        }
      } catch {
        setUploadWarning('Unable to read file text. Paste your resume text below.');
      }
      return;
    }

    setExtractingPdf(true);
    try {
      const arrayBuf = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuf);
      // Convert to base64 in chunks to send to /api/ai/extract-pdf
      let binary = '';
      for (let i = 0; i < bytes.length; i += 8192) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
      }
      const base64 = btoa(binary);
      try {
        const extracted = await api.ai.extractPdf(file.name, base64);
        if (extracted.isScanned || extracted.text.trim().length < 30) {
          setUploadWarning(
            'This PDF appears to be a scanned image or uses custom font encoding with little selectable text. Please paste your resume text below or upload a text-selectable PDF.'
          );
          if (extracted.text.trim().length > 0) {
            setResumeText(extracted.text);
          }
        } else {
          setResumeText(extracted.text);
          onNotify?.(`Extracted text from ${file.name} (${extracted.pageEstimate} page).`, 'success');
        }
      } catch {
        // Fallback client-side PDF literal scan if API route isn't reachable
        const localExtracted = extractReadablePdfText(bytes);
        if (localExtracted.length < 40) {
          setUploadWarning(
            'Could not extract selectable text from this PDF (it may be scanned or compressed). Paste your resume text below.'
          );
        } else {
          setResumeText(localExtracted);
        }
      }
    } finally {
      setExtractingPdf(false);
    }
  };

  const handleRunDeepAts = async () => {
    if (resumeText.trim().length < 30) {
      onNotify?.('Please enter at least 30 characters of resume text first.', 'error');
      return;
    }
    setAnalyzingDeep(true);
    try {
      const res = await api.ai.analyzeAts({
        resumeText,
        targetRole: atsRole,
        jobDescription: atsCheckMode === 'jd' ? jobDescription : '',
        fileName: uploadedFileName || 'resume-draft.txt',
      });
      setDeepReview(res.analysis);
      onNotify?.(
        res.analysis.mode === 'gemini'
          ? 'Gemini ATS audit complete and saved to your account.'
          : 'ATS audit complete and saved to your account.',
        'success'
      );
    } catch (err) {
      onNotify?.(
        err instanceof ApiError ? err.message : 'Unable to run deep ATS audit.',
        'error'
      );
    } finally {
      setAnalyzingDeep(false);
    }
  };

  const atsReport = useMemo(() => {
    const text = resumeText.trim();
    const lower = text.toLowerCase();
    const roleCfg = ROLE_KEYWORDS[atsRole];
    const matchedKeywords = roleCfg.keywords.filter((kw) => lower.includes(kw));
    const missingKeywords = roleCfg.keywords.filter((kw) => !lower.includes(kw));

    const hasContact = /@|github\.com|linkedin\.com/.test(lower);
    const hasEducation = /b\.tech|b\.e|cgpa|university|college|education/.test(lower);
    const hasExperienceOrProjects = /experience|project|intern|built|designed|reduced/.test(lower);
    const metricMatches = text.match(/\b\d+(\.\d+)?(%|x|ms|s|\+|k|lpa)\b/gi) || [];
    const metricCount = metricMatches.length;

    const actionVerbs = ['built', 'reduced', 'designed', 'implemented', 'optimized', 'cut', 'shipped', 'automated', 'improved'];
    const matchedVerbs = actionVerbs.filter((v) => lower.includes(v));

    const kwRatio = matchedKeywords.length / roleCfg.keywords.length;
    const structurePts =
      (hasContact ? 10 : 0) + (hasEducation ? 10 : 0) + (hasExperienceOrProjects ? 15 : 0);
    const metricPts = Math.min(25, metricCount * 5);
    const verbPts = Math.min(15, matchedVerbs.length * 3);
    const kwPts = Math.round(kwRatio * 25);
    const score = text.length < 40 ? 0 : Math.min(100, structurePts + metricPts + verbPts + kwPts);

    const suggestions: string[] = [];
    if (!hasContact) suggestions.push('Add GitHub, LinkedIn, and a clean campus email at the top.');
    if (!hasEducation) suggestions.push('Include degree title, graduation year, and CGPA explicitly.');
    if (metricCount < 3) {
      suggestions.push('Quantify at least 3 bullet points with latency, user scale, or % improvement numbers.');
    }
    if (missingKeywords.length > 0) {
      suggestions.push(
        `Weave high-signal ${roleCfg.label} terms into project bullets: ${missingKeywords.slice(0, 4).join(', ')}.`
      );
    }
    if (matchedVerbs.length < 3) {
      suggestions.push('Lead project bullets with concrete engineering verbs ("Reduced", "Indexed", "Shipped") instead of "Worked on".');
    }

    return {
      score,
      matchedKeywords,
      missingKeywords,
      metricCount,
      matchedVerbs,
      hasContact,
      hasEducation,
      hasExperienceOrProjects,
      suggestions,
    };
  }, [resumeText, atsRole]);

  // === 4. SKILL INTELLIGENCE STATE ===
  const [skillRole, setSkillRole] = useState<CareerTrackId>('fullstack');
  const [checkedSkills, setCheckedSkills] = useState<string[]>(() => {
    if (currentUser?.skillsChecked?.length) return currentUser.skillsChecked;
    try {
      const saved = localStorage.getItem(`${storageKey}_checked_skills`);
      return saved ? JSON.parse(saved) : ['fs-react', 'fs-ts', 'fs-rest'];
    } catch {
      return ['fs-react', 'fs-ts', 'fs-rest'];
    }
  });

  useEffect(() => {
    if (currentUser?.skillsChecked?.length) {
      setCheckedSkills(currentUser.skillsChecked);
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(`${storageKey}_checked_skills`, JSON.stringify(checkedSkills));
    } catch {
      // ignore
    }
  }, [checkedSkills, storageKey]);

  const activeMatrix =
    SKILL_MATRICES.find((m) => m.id === skillRole) || SKILL_MATRICES[0];

  const skillSummary = useMemo(() => {
    const allSkills = activeMatrix.categories.flatMap((c) => c.skills);
    const done = allSkills.filter((s) => checkedSkills.includes(s.id));
    const missingCore = allSkills.filter(
      (s) => !checkedSkills.includes(s.id) && s.priority === 'Core'
    );
    const missingOther = allSkills.filter(
      (s) => !checkedSkills.includes(s.id) && s.priority !== 'Core'
    );
    const pct = allSkills.length > 0 ? Math.round((done.length / allSkills.length) * 100) : 0;
    return { total: allSkills.length, doneCount: done.length, pct, missingCore, missingOther };
  }, [activeMatrix, checkedSkills]);

  const toggleSkill = (id: string) => {
    const next = checkedSkills.includes(id)
      ? checkedSkills.filter((x) => x !== id)
      : [...checkedSkills, id];
    setCheckedSkills(next);
    if (currentUser) {
      api.student.saveSkills(next).catch((err) =>
        onNotify?.(
          err instanceof ApiError ? err.message : 'Could not save your skill checklist.',
          'error'
        )
      );
    }
  };

  const handleDetectSkillsFromResume = () => {
    const lower = resumeText.toLowerCase();
    const detected = new Set(checkedSkills);
    let newlyFound = 0;
    for (const [skillId, terms] of Object.entries(SKILL_MATCH_KEYWORDS)) {
      if (terms.some((t) => lower.includes(t))) {
        if (!detected.has(skillId)) newlyFound += 1;
        detected.add(skillId);
      }
    }
    const next = [...detected];
    setCheckedSkills(next);
    if (currentUser) {
      api.student.saveSkills(next).catch((err) =>
        onNotify?.(
          err instanceof ApiError ? err.message : 'Could not save your detected skills.',
          'error'
        )
      );
    }
    onNotify?.(
      newlyFound > 0
        ? `Detected and checked ${newlyFound} additional skills from your resume.`
        : 'Checked resume text—all matching skills are already ticked.',
      'success'
    );
  };

  // === 5. OFFER & CTC COMPARATOR STATE ===
  const [offerA, setOfferA] = useState({
    name: 'Kinetix Cloud (Hybrid)',
    ctc: 9.0,
    varPct: 10,
    joiningBonus: 50000,
    rentMonthly: 18000,
  });
  const [offerB, setOfferB] = useState({
    name: 'FinStack Systems (Remote)',
    ctc: 7.8,
    varPct: 5,
    joiningBonus: 0,
    rentMonthly: 0,
  });

  const offerACalc = useMemo(() => {
    const est = estimateMonthlyInHand(offerA.ctc, offerA.varPct, true);
    const netAfterRent = est.monthlyInHand - offerA.rentMonthly;
    const year1Total = est.fixedAnnual + offerA.joiningBonus - offerA.rentMonthly * 12;
    return { ...est, netAfterRent, year1Total };
  }, [offerA]);

  const offerBCalc = useMemo(() => {
    const est = estimateMonthlyInHand(offerB.ctc, offerB.varPct, true);
    const netAfterRent = est.monthlyInHand - offerB.rentMonthly;
    const year1Total = est.fixedAnnual + offerB.joiningBonus - offerB.rentMonthly * 12;
    return { ...est, netAfterRent, year1Total };
  }, [offerB]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div
        className={`grid grid-cols-1 gap-6 items-start ${
          hasWorkspaceNavigation ? '' : 'xl:grid-cols-12'
        }`}
      >
        {!hasWorkspaceNavigation && (
          <aside
            role="tablist"
            aria-label="Toolkit tools"
            className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:sticky xl:top-24 xl:col-span-3 xl:grid-cols-1"
          >
            {TOOL_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectTab(tab.id)}
                  className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-primary bg-wash-lavender/75'
                      : 'border-outline-variant bg-surface hover:bg-surface-subtle hover:border-primary/30'
                  }`}
                >
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      active
                        ? 'bg-on-surface text-surface'
                        : 'bg-surface-container-low text-primary'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <span
                      className={`block text-sm font-semibold truncate ${
                        active ? 'text-primary' : 'text-on-surface'
                      }`}
                    >
                      {tab.label}
                    </span>
                    <span className="hidden sm:block text-[11px] text-on-surface-variant truncate">
                      {tab.desc}
                    </span>
                  </div>
                </button>
              );
            })}
          </aside>
        )}

        <div className={`min-w-0 ${hasWorkspaceNavigation ? '' : 'xl:col-span-9'}`}>

      {/* === TAB 1: CAREER DISCOVERY QUIZ === */}
      {activeTab === 'quiz' && (
        <section className="glass-panel rounded-2xl border border-outline-variant p-6 sm:p-8">
          {!quizCompleted ? (
            <div className="mx-auto max-w-2xl">
              <div className="flex items-center justify-between text-xs font-mono text-on-surface-variant mb-3">
                <span>
                  QUESTION {quizStep + 1} OF {QUIZ_QUESTIONS.length}
                </span>
                <span>
                  {Math.round(((quizStep + 1) / QUIZ_QUESTIONS.length) * 100)}% COMPLETE
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-surface-container mb-8 overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${((quizStep + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
                />
              </div>

              {(() => {
                const currentQ = QUIZ_QUESTIONS[quizStep];
                const chosen = quizAnswers[currentQ.id];
                return (
                  <div>
                    <h2 className="font-headline text-2xl font-bold text-on-surface">
                      {currentQ.prompt}
                    </h2>
                    <p className="text-sm text-on-surface-variant mt-1.5">{currentQ.helper}</p>

                    <div className="mt-6 space-y-3">
                      {currentQ.options.map((opt) => {
                        const isPicked = chosen === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleAnswerQuiz(currentQ.id, opt.id)}
                            className={`w-full text-left rounded-xl border p-4 transition-all ${
                              isPicked
                                ? 'border-primary bg-wash-lavender/70 shadow-xs'
                                : 'border-outline-variant bg-surface hover:border-primary/40 hover:bg-surface-subtle'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <span className="font-semibold text-sm text-on-surface">
                                {opt.label}
                              </span>
                              <ArrowRight className="h-4 w-4 text-primary shrink-0" />
                            </div>
                            <p className="text-xs text-on-surface-variant mt-1">{opt.detail}</p>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-6 flex items-center justify-between">
                      <button
                        type="button"
                        disabled={quizStep === 0}
                        onClick={() => setQuizStep((s) => Math.max(0, s - 1))}
                        className="text-xs font-semibold text-on-surface-variant hover:text-primary disabled:opacity-40"
                      >
                        ← Previous question
                      </button>
                      <button
                        type="button"
                        onClick={handleResetQuiz}
                        className="text-xs font-medium text-on-surface-variant hover:text-tertiary"
                      >
                        Reset progress
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between border-b border-outline-variant pb-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary uppercase tracking-wide">
                    <Sparkles className="h-3.5 w-3.5" />
                    Recommended Career Track
                  </span>
                  <h2 className="font-headline text-2xl sm:text-3xl font-bold text-on-surface mt-1">
                    {quizResult.title}
                  </h2>
                  <p className="font-mono text-xs text-primary mt-1">{quizResult.subtitle}</p>
                  <p className="text-sm text-on-surface-variant mt-3 max-w-2xl leading-relaxed">
                    {quizResult.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-outline-variant bg-surface px-4 py-2 text-xs font-semibold text-on-surface hover:bg-wash-lavender"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retake Quiz</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-4">
                  <h3 className="font-headline text-lg font-semibold text-on-surface">
                    6-Week Execution Roadmap
                  </h3>
                  <div className="space-y-3">
                    {quizResult.weeklyRoadmap.map((step) => (
                      <div
                        key={step.week}
                        className="rounded-xl bg-surface-subtle border border-outline-variant p-4"
                      >
                        <span className="font-mono text-xs font-semibold text-primary">
                          {step.week}
                        </span>
                        <h4 className="text-sm font-semibold text-on-surface mt-1">
                          {step.focus}
                        </h4>
                        <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                          Deliverable: {step.deliverable}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-6">
                  <div>
                    <h3 className="font-headline text-lg font-semibold text-on-surface mb-3">
                      Core Stack Priorities
                    </h3>
                    <p className="text-sm font-mono text-on-surface-variant">
                      {quizResult.coreStack.join(' · ')}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-headline text-lg font-semibold text-on-surface mb-3">
                      Build These Projects Next
                    </h3>
                    <div className="space-y-2">
                      {quizResult.recommendedProjectIds.map((pid) => {
                        const proj = projects.find((p) => p.id === pid || p.slug === pid);
                        if (!proj) return null;
                        return (
                          <button
                            key={proj.id}
                            type="button"
                            onClick={() => onExploreProject(proj)}
                            className="w-full flex items-center justify-between rounded-lg border border-outline-variant bg-surface px-4 py-3 text-left hover:border-primary/40 hover:bg-wash-lavender/40 transition-colors"
                          >
                            <div>
                              <span className="block text-sm font-semibold text-on-surface">
                                {proj.title}
                              </span>
                              <span className="text-xs text-on-surface-variant">
                                {proj.stack.slice(0, 3).join(' · ')}
                              </span>
                            </div>
                            <ArrowRight className="h-4 w-4 text-primary shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-headline text-lg font-semibold text-on-surface mb-3">
                      Matching Verified Roles
                    </h3>
                    <div className="space-y-2">
                      {quizResult.recommendedJobIds.map((jid) => {
                        const job = jobs.find((j) => j.id === jid || j.slug === jid);
                        if (!job) return null;
                        return (
                          <button
                            key={job.id}
                            type="button"
                            onClick={() => onInspectJob(job)}
                            className="w-full flex items-center justify-between rounded-lg border border-outline-variant bg-surface px-4 py-3 text-left hover:border-secondary/40 hover:bg-wash-mint/40 transition-colors"
                          >
                            <div>
                              <span className="block text-sm font-semibold text-on-surface">
                                {job.role}
                              </span>
                              <span className="text-xs text-on-surface-variant">
                                {job.company} · {job.compensation}
                              </span>
                            </div>
                            <ArrowRight className="h-4 w-4 text-secondary shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {aiCareerAdvice && (
                    <div className="rounded-xl bg-wash-lavender/60 border border-primary/20 p-4 space-y-2 text-xs">
                      <span className="font-mono font-semibold text-primary uppercase">
                        {aiCareerAdvice.mode === 'gemini' ? 'Gemini Guidance' : 'Tailored Guidance'}
                      </span>
                      <p className="text-on-surface leading-relaxed">
                        {aiCareerAdvice.personalizedTip}
                      </p>
                      <ul className="space-y-1 text-on-surface-variant">
                        {aiCareerAdvice.focusNext.map((item) => (
                          <li key={item}>• {item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {quizHistory.length > 0 && (
                    <div className="rounded-xl bg-surface-subtle border border-outline-variant p-4 space-y-2">
                      <h4 className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                        Saved Quiz History ({quizHistory.length})
                      </h4>
                      <div className="space-y-1.5 text-xs">
                        {quizHistory.slice(0, 3).map((item) => (
                          <div key={item.id} className="flex items-center justify-between">
                            <span className="font-medium text-on-surface">
                              {CAREER_TRACKS[item.recommendedTrack]?.title || item.recommendedTrack}
                            </span>
                            <span className="font-mono text-on-surface-variant">
                              {new Date(item.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* === TAB 2: COLLEGE SURVIVAL KIT === */}
      {activeTab === 'survival-kit' && (
        <div className="space-y-8">
          <ToolOverviewHeader
            title="College Survival Kit"
            subtitle="Your college life, simplified. Six free calculators for attendance, grades, eligibility, salary, marks and credits."
            ctaLabel="Open the kit"
            onCtaClick={() => scrollToWorkspace('survival-workspace')}
            steps={[
              {
                title: 'Pick a calculator',
                description: 'Choose the one you need right now.',
              },
              {
                title: 'Enter your numbers',
                description: 'All calculations happen straight away in your browser.',
              },
              {
                title: 'Get the answer',
                description: 'See the numbers you need, with clear targets.',
              },
            ]}
            benefits={[
              'No sign up needed',
              'Nothing you type is saved or sent anywhere',
              'Made for Indian college grading systems',
              'Works on your phone',
            ]}
          />

          {/* The calculators 5-card grid */}
          <div className="space-y-4">
            <h3 className="font-display text-xl font-bold text-on-surface">
              The calculators
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {(
                [
                  {
                    id: 'attendance',
                    title: 'Attendance Calculator',
                    description: 'Know how many classes you can miss or must attend to hit 75%.',
                  },
                  {
                    id: 'cgpa',
                    title: 'CGPA / SGPA Calculator',
                    description: 'Forecast semester GPAs and check what you need to cross target cutoffs.',
                  },
                  {
                    id: 'eligibility',
                    title: 'Placement Eligibility',
                    description: 'Compare your CGPA, backlogs, and batch against verified hiring drives.',
                  },
                  {
                    id: 'salary',
                    title: 'CTC to In-Hand Salary',
                    description: 'Estimate monthly take-home pay under PF and current tax slabs.',
                  },
                  {
                    id: 'marks',
                    title: 'Marks and Percentage',
                    description: 'Convert 10-point university CGPA scores to standard application percentages.',
                  },
                  {
                    id: 'credits',
                    title: 'Credit & Minor Planner',
                    description: 'Track remaining core degree and minor specialization credits per semester.',
                  },
                ] as { id: SurvivalCalcId; title: string; description: string }[]
              ).map((card) => {
                const selected = activeCalc === card.id;
                return (
                  <div
                    key={card.id}
                    className={`glass-card rounded-[20px] p-5 flex flex-col justify-between transition-all ${
                      selected ? 'ring-2 ring-primary/50' : ''
                    }`}
                  >
                    <div>
                      <h4 className="font-display text-base font-bold text-on-surface">
                        {card.title}
                      </h4>
                      <p className="mt-1.5 text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCalc(card.id);
                        scrollToWorkspace('survival-workspace');
                      }}
                      className="mt-4 w-fit inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-primary hover:underline whitespace-nowrap"
                    >
                      <span>Open</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <section
            id="survival-workspace"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-24"
          >
            <aside className="lg:col-span-4 space-y-2">
              {(Object.keys(SURVIVAL_PREVIEWS) as SurvivalCalcId[]).map((id) => {
                const item = SURVIVAL_PREVIEWS[id];
                const active = activeCalc === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectCalc(id)}
                    className={`w-full text-left rounded-xl border p-4 transition-all ${
                      active
                        ? 'border-secondary bg-wash-mint/70 shadow-xs'
                        : 'border-outline-variant bg-surface hover:bg-surface-subtle'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-on-surface">{item.title}</span>
                      <span className="font-mono text-xs text-secondary">{item.shortLabel}</span>
                    </div>
                  </button>
                );
              })}
            </aside>

            <div className="lg:col-span-8 glass-panel rounded-2xl border border-outline-variant p-6 sm:p-8">
            {activeCalc === 'cgpa' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-headline text-2xl font-bold text-on-surface">
                    CGPA / SGPA Forecaster
                  </h2>
                  <p className="text-sm text-on-surface-variant mt-1">
                    Find the exact SGPA needed next semester to clear tier-1 placement cutoffs.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Current CGPA</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="10"
                      value={userCgpa}
                      onChange={(e) => onChangeUserCgpa(Number(e.target.value) || 0)}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-sm text-on-surface focus:border-primary focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Target CGPA</span>
                    <input
                      type="number"
                      step="0.05"
                      min="0"
                      max="10"
                      value={targetCgpa}
                      onChange={(e) => setTargetCgpa(Number(e.target.value) || 0)}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-sm text-on-surface focus:border-primary focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Completed Credits</span>
                    <input
                      type="number"
                      min="1"
                      max="250"
                      value={completedCredits}
                      onChange={(e) => setCompletedCredits(Number(e.target.value) || 1)}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-sm text-on-surface focus:border-primary focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Upcoming Semester Credits</span>
                    <input
                      type="number"
                      min="1"
                      max="40"
                      value={nextSemCredits}
                      onChange={(e) => setNextSemCredits(Number(e.target.value) || 1)}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-sm text-on-surface focus:border-primary focus:outline-none"
                    />
                  </label>
                </div>

                <div className="rounded-xl bg-wash-mint/60 border border-secondary/25 p-5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-secondary">
                    Required Next Semester SGPA
                  </span>
                  <div className="mt-1 font-mono text-4xl font-bold text-on-surface tabular-nums">
                    {requiredSgpa > 10 ? '> 10.00' : Math.max(0, requiredSgpa).toFixed(2)} SGPA
                  </div>
                  <p className="mt-2 text-sm text-on-surface-variant">
                    {requiredSgpa > 10
                      ? `Crossing ${targetCgpa.toFixed(2)} in one semester is mathematically out of reach (${requiredSgpa.toFixed(2)} needed). Split your goal across two semesters.`
                      : requiredSgpa <= 0
                      ? 'You have already locked this CGPA target cleanly.'
                      : `Scoring ${requiredSgpa.toFixed(2)} across ${nextSemCredits} credits moves your cumulative GPA to ${targetCgpa.toFixed(2)}.`}
                  </p>
                </div>
              </div>
            )}

            {activeCalc === 'attendance' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-headline text-2xl font-bold text-on-surface">
                    75% Attendance Buffer Calculator
                  </h2>
                  <p className="text-sm text-on-surface-variant mt-1">
                    Know exactly how many lectures you can safely miss or must attend consecutively.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Classes Attended</span>
                    <input
                      type="number"
                      min="0"
                      value={classesAttended}
                      onChange={(e) => setClassesAttended(Math.max(0, Number(e.target.value)))}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-sm focus:border-primary focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Total Conducted</span>
                    <input
                      type="number"
                      min="1"
                      value={classesConducted}
                      onChange={(e) => setClassesConducted(Math.max(1, Number(e.target.value)))}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-sm focus:border-primary focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Required %</span>
                    <input
                      type="number"
                      min="50"
                      max="95"
                      value={attendanceTarget}
                      onChange={(e) => setAttendanceTarget(Math.min(95, Math.max(50, Number(e.target.value))))}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-sm focus:border-primary focus:outline-none"
                    />
                  </label>
                </div>

                <div
                  className={`rounded-xl border p-5 ${
                    attendanceStats.safe
                      ? 'bg-wash-mint/60 border-secondary/25'
                      : 'bg-wash-rose/70 border-tertiary/25'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                      Current Standing: {attendanceStats.pct}%
                    </span>
                    <span
                      className={`font-mono text-xs font-semibold ${
                        attendanceStats.safe ? 'text-secondary' : 'text-tertiary'
                      }`}
                    >
                      {attendanceStats.safe ? 'ABOVE THRESHOLD' : 'BELOW THRESHOLD'}
                    </span>
                  </div>
                  <div className="mt-2 font-mono text-3xl font-bold text-on-surface tabular-nums">
                    {attendanceStats.safe
                      ? `${attendanceStats.count} classes safe to skip`
                      : `Attend next ${attendanceStats.count} classes`}
                  </div>
                  <p className="mt-2 text-sm text-on-surface-variant">
                    {attendanceStats.safe
                      ? `Skipping up to ${attendanceStats.count} upcoming lectures keeps you at or above ${attendanceTarget}%.`
                      : `Attending ${attendanceStats.count} consecutive lectures brings your percentage back to ${attendanceTarget}%.`}
                  </p>
                </div>
              </div>
            )}

            {activeCalc === 'eligibility' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-headline text-2xl font-bold text-on-surface">
                    Placement Eligibility Checker
                  </h2>
                  <p className="text-sm text-on-surface-variant mt-1">
                    Check how your current CGPA, backlogs, and batch match active verified roles.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Your CGPA</span>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      value={userCgpa}
                      onChange={(e) => onChangeUserCgpa(Number(e.target.value) || 0)}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-sm focus:border-primary focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Active Backlogs</span>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={activeBacklogs}
                      onChange={(e) => setActiveBacklogs(Math.max(0, Number(e.target.value)))}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-sm focus:border-primary focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Graduation Batch</span>
                    <select
                      value={gradBatch}
                      onChange={(e) => setGradBatch(Number(e.target.value))}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-sm focus:border-primary focus:outline-none"
                    >
                      <option value={2025}>2025</option>
                      <option value={2026}>2026</option>
                      <option value={2027}>2027</option>
                    </select>
                  </label>
                </div>

                <div className="rounded-xl bg-wash-lavender/60 border border-primary/20 p-4 flex items-center justify-between">
                  <span className="text-sm font-semibold text-on-surface">
                    Eligible Drives for Batch {gradBatch}
                  </span>
                  <span className="font-mono text-xl font-bold text-primary tabular-nums">
                    {eligibilityMatches.filter((m) => m.eligible).length} / {jobs.length} Roles
                  </span>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-outline-variant/60 rounded-xl border border-outline-variant">
                  {eligibilityMatches.map(({ job, eligible }) => (
                    <button
                      key={job.id}
                      type="button"
                      onClick={() => onInspectJob(job)}
                      className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-surface-subtle transition-colors"
                    >
                      <div>
                        <span className="block text-sm font-semibold text-on-surface">
                          {job.role} — {job.company}
                        </span>
                        <span className="text-xs text-on-surface-variant font-mono">
                          Min {job.minCgpa.toFixed(1)} CGPA · Batches {job.batches.join(', ')}
                        </span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-xs font-semibold ${
                          eligible ? 'text-secondary' : 'text-outline'
                        }`}
                      >
                        {eligible ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Eligible</span>
                          </>
                        ) : (
                          <span>Locked</span>
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeCalc === 'salary' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-headline text-2xl font-bold text-on-surface">
                    In-Hand Salary Estimator
                  </h2>
                  <p className="text-sm text-on-surface-variant mt-1">
                    Convert campus CTC LPA into realistic monthly take-home under New Tax Regime + PF.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Annual CTC (LPA)</span>
                    <input
                      type="number"
                      step="0.5"
                      min="2"
                      max="60"
                      value={salCtc}
                      onChange={(e) => setSalCtc(Math.max(1, Number(e.target.value)))}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-sm focus:border-primary focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Variable Bonus (%)</span>
                    <input
                      type="number"
                      min="0"
                      max="40"
                      value={salVarPct}
                      onChange={(e) => setSalVarPct(Math.min(40, Math.max(0, Number(e.target.value))))}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-sm focus:border-primary focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">PF Option</span>
                    <select
                      value={salFlatPf ? 'flat' : 'pct'}
                      onChange={(e) => setSalFlatPf(e.target.value === 'flat')}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
                    >
                      <option value="flat">₹1,800 / mo Statutory</option>
                      <option value="pct">12% of Basic Pay</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-xl bg-wash-mint/70 border border-secondary/25 p-4">
                    <span className="text-xs font-semibold text-secondary">Monthly Take-Home</span>
                    <div className="mt-1 font-mono text-2xl font-bold text-on-surface tabular-nums">
                      ₹{salaryBreakdown.monthlyInHand.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="rounded-xl bg-surface-subtle border border-outline-variant p-4">
                    <span className="text-xs font-semibold text-on-surface-variant">Annual PF</span>
                    <div className="mt-1 font-mono text-2xl font-bold text-on-surface tabular-nums">
                      ₹{salaryBreakdown.annualPf.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="rounded-xl bg-surface-subtle border border-outline-variant p-4">
                    <span className="text-xs font-semibold text-on-surface-variant">Est. Annual Tax</span>
                    <div className="mt-1 font-mono text-2xl font-bold text-on-surface tabular-nums">
                      ₹{salaryBreakdown.annualTax.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeCalc === 'marks' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-headline text-2xl font-bold text-on-surface">
                    Marks &amp; Percentage Converter
                  </h2>
                  <p className="text-sm text-on-surface-variant mt-1">
                    Convert your 10-point university CGPA into official application percentage formats.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">10-Point CGPA</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="10"
                      value={convCgpa}
                      onChange={(e) => setConvCgpa(Math.min(10, Math.max(0, Number(e.target.value))))}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-sm focus:border-primary focus:outline-none"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">University Formula</span>
                    <select
                      value={univRule}
                      onChange={(e) => setUnivRule(e.target.value as typeof univRule)}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
                    >
                      <option value="cbse">Standard / AICTE (CGPA × 9.5)</option>
                      <option value="vtu">VTU / NIT Formula ((CGPA − 0.75) × 10)</option>
                      <option value="mumbai">Mumbai Univ (7.4 × CGPA + 12)</option>
                      <option value="direct">Direct 10× Multiplier</option>
                    </select>
                  </label>
                </div>

                <div className="rounded-xl bg-wash-sky/75 border border-primary/20 p-5">
                  <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                    Equivalent Percentage
                  </span>
                  <div className="mt-1 font-mono text-4xl font-bold text-on-surface tabular-nums">
                    {Math.min(100, convertedPercent).toFixed(2)}%
                  </div>
                  <p className="mt-2 text-xs text-on-surface-variant">
                    {convertedPercent >= 75
                      ? 'First Class with Distinction band on most Indian engineering transcripts.'
                      : 'First Class eligibility range — always cross-verify with your university registrar memo.'}
                  </p>
                </div>
              </div>
            )}

            {activeCalc === 'credits' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-headline text-2xl font-bold text-on-surface">
                    Credit &amp; Minor Specialization Planner
                  </h2>
                  <p className="text-sm text-on-surface-variant mt-1">
                    Track remaining major and minor degree credits against remaining semesters.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Degree Credits Req.</span>
                    <input
                      type="number"
                      value={degreeCreditsReq}
                      onChange={(e) => setDegreeCreditsReq(Math.max(60, Number(e.target.value)))}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 font-mono text-sm"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Core Earned</span>
                    <input
                      type="number"
                      value={coreEarned}
                      onChange={(e) => setCoreEarned(Math.max(0, Number(e.target.value)))}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 font-mono text-sm"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Semesters Left</span>
                    <input
                      type="number"
                      min="1"
                      max="8"
                      value={semsLeft}
                      onChange={(e) => setSemsLeft(Math.max(1, Number(e.target.value)))}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 font-mono text-sm"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Minor / Honours Target</span>
                    <input
                      type="number"
                      value={minorTarget}
                      onChange={(e) => setMinorTarget(Math.max(0, Number(e.target.value)))}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 font-mono text-sm"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-on-surface">Minor Credits Earned</span>
                    <input
                      type="number"
                      value={minorEarned}
                      onChange={(e) => setMinorEarned(Math.max(0, Number(e.target.value)))}
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 font-mono text-sm"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-wash-lavender/70 border border-primary/20 p-4">
                    <span className="text-xs font-semibold text-primary">Core Load / Sem</span>
                    <div className="mt-1 font-mono text-2xl font-bold text-on-surface tabular-nums">
                      {Math.max(0, (degreeCreditsReq - coreEarned) / semsLeft).toFixed(1)} credits/sem
                    </div>
                  </div>
                  <div className="rounded-xl bg-wash-mint/70 border border-secondary/25 p-4">
                    <span className="text-xs font-semibold text-secondary">Minor Remaining</span>
                    <div className="mt-1 font-mono text-2xl font-bold text-on-surface tabular-nums">
                      {Math.max(0, minorTarget - minorEarned)} / {minorTarget} credits left
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
        </div>
      )}

      {/* === TAB 3: ATS RESUME ANALYZER === */}
      {activeTab === 'ats' && (
        <div>
          <ToolOverviewHeader
            title="ATS Resume Analyzer"
            subtitle="Upload your resume and get clear tips to improve it before you apply."
            ctaLabel="Check my resume, it's free"
            onCtaClick={() => scrollToWorkspace('ats-workspace')}
            showLoginPrompt={!studentName}
            onLoginClick={() => onNavigate('login')}
            steps={[
              {
                title: 'Upload your resume',
                description: 'Add your resume as a PDF or Word file.',
              },
              {
                title: 'Pick a check',
                description: 'Run a general health check, or paste a job description to compare.',
              },
              {
                title: 'Fix and re-check',
                description: 'Follow the tips, update your resume and scan again.',
              },
            ]}
            benefits={[
              'A score out of 100 for how well your resume reads in hiring software',
              'Keywords you have and keywords you are missing',
              'Section by section tips you can act on',
              'Better wording suggestions for your bullet points',
            ]}
            disclaimer="The score is an estimate to guide you. It does not guarantee a shortlist or a job."
          />

          <section id="ats-workspace" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-24">
            <div className="lg:col-span-7 glass-panel rounded-2xl border border-outline-variant p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-xl font-bold text-on-surface">
                    Resume Content Input
                  </h2>
                  <p className="text-xs text-on-surface-variant">
                    Upload a resume file or paste plain text from your PDF to run an instant ATS audit.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/15 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>
                      {extractingPdf
                        ? 'Extracting PDF...'
                        : uploadedFileName
                        ? 'Replace File'
                        : 'Upload PDF / TXT'}
                    </span>
                    <input
                      type="file"
                      accept=".txt,.md,.pdf"
                      onChange={handleResumeFileUpload}
                      className="sr-only"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setUploadWarning(null);
                      setDeepReview(null);
                      setResumeText(SAMPLE_STRONG_RESUME);
                    }}
                    className="rounded-full border border-outline-variant bg-surface px-3 py-1 text-xs font-semibold text-primary hover:bg-wash-lavender"
                  >
                    Load Strong Sample
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUploadWarning(null);
                      setDeepReview(null);
                      setResumeText(SAMPLE_WEAK_RESUME);
                    }}
                    className="rounded-full border border-outline-variant bg-surface px-3 py-1 text-xs font-semibold text-on-surface-variant hover:bg-wash-rose"
                  >
                    Load Weak Draft
                  </button>
                </div>
              </div>
              {uploadedFileName && (
                <p className="text-xs font-medium text-secondary">
                  Loaded file: {uploadedFileName}
                </p>
              )}
              {uploadWarning && (
                <div className="rounded-xl bg-warning-container border border-warning/30 px-3.5 py-2.5 text-xs font-medium text-on-warning-container">
                  {uploadWarning}
                </div>
              )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-on-surface-variant">Target Role:</span>
                {(Object.keys(ROLE_KEYWORDS) as CareerTrackId[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setAtsRole(r)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                      atsRole === r
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-subtle border border-outline-variant text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {ROLE_KEYWORDS[r].label}
                  </button>
                ))}
              </div>

              <div className="inline-flex rounded-full border border-outline-variant bg-surface p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setAtsCheckMode('general')}
                  className={`rounded-full px-3 py-1 font-semibold transition-colors ${
                    atsCheckMode === 'general'
                      ? 'bg-on-surface text-surface'
                      : 'text-on-surface-variant'
                  }`}
                >
                  Health Check
                </button>
                <button
                  type="button"
                  onClick={() => setAtsCheckMode('jd')}
                  className={`rounded-full px-3 py-1 font-semibold transition-colors ${
                    atsCheckMode === 'jd'
                      ? 'bg-on-surface text-surface'
                      : 'text-on-surface-variant'
                  }`}
                >
                  Compare with JD
                </button>
              </div>
            </div>

            {atsCheckMode === 'jd' && (
              <div className="space-y-2 rounded-xl border border-primary/25 bg-wash-lavender/35 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-on-surface">
                    Target Job Description
                  </span>
                  <select
                    aria-label="Load job description from Career Nest role"
                    defaultValue=""
                    onChange={(e) => {
                      const picked = jobs.find((j) => j.id === e.target.value);
                      if (picked) {
                        setJobDescription(
                          `${picked.role} at ${picked.company}\nRequired Skills: ${picked.skills.join(', ')}\n${picked.overview}\n${picked.responsibilities.join('\n')}`
                        );
                      }
                    }}
                    className="rounded-lg border border-outline-variant bg-surface px-2.5 py-1 text-xs text-on-surface"
                  >
                    <option value="">Quick-fill from Career Nest job...</option>
                    {jobs.slice(0, 10).map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.role} — {j.company}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={4}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job description here to compare required keywords and get tailored bullet rewrites..."
                  className="w-full rounded-lg border border-outline-variant bg-surface p-3 font-mono text-xs text-on-surface focus:border-primary focus:outline-none"
                />
              </div>
            )}

            <textarea
              rows={13}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your resume text here or upload a digital PDF / TXT file..."
              className="w-full rounded-xl border border-outline-variant bg-surface-subtle p-4 font-mono text-xs leading-relaxed text-on-surface focus:border-primary focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-on-surface-variant">
                {currentUser
                  ? 'Audits automatically save extracted text & score history to your account.'
                  : 'Sign in to save your ATS audit history.'}
              </span>
              <button
                type="button"
                disabled={analyzingDeep}
                onClick={handleRunDeepAts}
                className="btn-aurora-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold disabled:opacity-60"
              >
                {analyzingDeep ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Wand2 className="h-3.5 w-3.5" />
                )}
                <span>{analyzingDeep ? 'Analyzing...' : 'Run Deep AI Audit & Bullet Rewrites'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="glass-panel rounded-2xl border border-outline-variant p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                  Computed Readiness
                </span>
                <span
                  className={`font-mono text-xs font-semibold ${
                    atsReport.score >= 75
                      ? 'text-secondary'
                      : atsReport.score >= 50
                      ? 'text-warning'
                      : 'text-tertiary'
                  }`}
                >
                  {atsReport.score >= 75 ? 'INTERVIEW READY' : atsReport.score >= 50 ? 'NEEDS POLISH' : 'REBUILD'}
                </span>
              </div>
              <div className="mt-2 font-mono text-4xl font-bold text-on-surface tabular-nums">
                {atsReport.score} <span className="text-lg font-normal text-outline">/ 100</span>
              </div>
              <div className="mt-3 h-2 w-full rounded-full bg-surface-container overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    atsReport.score >= 75 ? 'bg-secondary' : atsReport.score >= 50 ? 'bg-warning' : 'bg-tertiary'
                  }`}
                  style={{ width: `${atsReport.score}%` }}
                />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-surface-subtle border border-outline-variant p-3">
                  <span className="text-on-surface-variant">Quantified Metrics</span>
                  <div className="mt-0.5 font-mono text-lg font-semibold text-on-surface tabular-nums">
                    {atsReport.metricCount} found
                  </div>
                </div>
                <div className="rounded-lg bg-surface-subtle border border-outline-variant p-3">
                  <span className="text-on-surface-variant">Role Keywords</span>
                  <div className="mt-0.5 font-mono text-lg font-semibold text-primary tabular-nums">
                    {atsReport.matchedKeywords.length} / {ROLE_KEYWORDS[atsRole].keywords.length}
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-4">
              <h3 className="font-headline text-base font-semibold text-on-surface">
                Keyword Coverage
              </h3>
              <div className="space-y-2 text-xs">
                <div>
                  <span className="font-semibold text-secondary">Matched: </span>
                  <span className="font-mono text-on-surface-variant">
                    {atsReport.matchedKeywords.length > 0
                      ? atsReport.matchedKeywords.join(' · ')
                      : 'None yet'}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-tertiary">Missing High-Signal: </span>
                  <span className="font-mono text-on-surface-variant">
                    {atsReport.missingKeywords.length > 0
                      ? atsReport.missingKeywords.join(' · ')
                      : 'All target keywords covered!'}
                  </span>
                </div>
              </div>

              {atsReport.suggestions.length > 0 && (
                <div className="pt-3 border-t border-outline-variant space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                    Actionable Fixes
                  </h4>
                  <ul className="space-y-2 text-xs text-on-surface">
                    {atsReport.suggestions.map((sug, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <AlertCircle className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                        <span>{sug}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {deepReview && (
                <div className="pt-3 border-t border-outline-variant space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-primary uppercase">
                      {deepReview.mode === 'gemini' ? 'Gemini AI Deep Audit' : 'Deep ATS Engine'}
                    </span>
                    <span className="font-mono font-bold text-on-surface">
                      {deepReview.score} / 100
                    </span>
                  </div>
                  <p className="text-on-surface leading-relaxed">{deepReview.summary}</p>

                  {deepReview.jdMatched.length + deepReview.jdMissing.length > 0 && (
                    <div className="rounded-lg bg-surface-subtle border border-outline-variant p-3 space-y-1.5">
                      <div>
                        <strong className="text-secondary">JD Matched: </strong>
                        <span className="font-mono text-on-surface-variant">
                          {deepReview.jdMatched.join(' · ') || 'None'}
                        </span>
                      </div>
                      <div>
                        <strong className="text-tertiary">JD Missing: </strong>
                        <span className="font-mono text-on-surface-variant">
                          {deepReview.jdMissing.join(' · ') || 'None'}
                        </span>
                      </div>
                    </div>
                  )}

                  {deepReview.strengths.length > 0 && (
                    <div>
                      <span className="font-semibold text-secondary">Strengths: </span>
                      <span className="text-on-surface-variant">
                        {deepReview.strengths.join(' ')}
                      </span>
                    </div>
                  )}

                  {deepReview.suggestedActionVerbs.length > 0 && (
                    <div>
                      <span className="font-semibold text-on-surface">Suggested Action Verbs: </span>
                      <span className="font-mono text-primary">
                        {deepReview.suggestedActionVerbs.join(' · ')}
                      </span>
                    </div>
                  )}

                  {deepReview.bulletRewrites.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-semibold uppercase tracking-wide text-on-surface-variant">
                        Bullet-Point Rewrites
                      </h4>
                      {deepReview.bulletRewrites.map((bw, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg bg-surface-subtle border border-outline-variant p-3 space-y-1.5"
                        >
                          <p className="text-on-surface-variant line-through">{bw.original}</p>
                          <p className="font-medium text-on-surface">{bw.improved}</p>
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="text-[11px] text-secondary">{bw.reason}</span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(bw.improved).catch(() => {});
                                setCopiedRewriteIdx(idx);
                                window.setTimeout(() => setCopiedRewriteIdx(null), 1500);
                              }}
                              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline shrink-0"
                            >
                              {copiedRewriteIdx === idx ? (
                                <>
                                  <Check className="h-3 w-3" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => onNavigate('templates')}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-primary-container/75 py-2.5 text-xs font-semibold text-on-primary-container hover:bg-primary-container transition-colors"
              >
                <span>Open Single-Column ATS Templates</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          </section>

          <ToolAfterBanner
            stepLabel="After this: step 5 of 5"
            title="Apply for jobs"
            description="Find internships and fresher jobs, then track every application."
            ctaLabel="Find jobs"
            icon="jobs"
            onAction={() => onNavigate('jobs')}
          />
        </div>
      )}

      {/* === TAB 4: SKILL INTELLIGENCE === */}
      {activeTab === 'skills' && (
        <div>
          <ToolOverviewHeader
            title="Skill Intelligence"
            subtitle="Pick a job role and see which skills you already have and which you still need."
            ctaLabel="Check my skills, it's free"
            onCtaClick={() => scrollToWorkspace('skill-workspace')}
            showLoginPrompt={!studentName}
            onLoginClick={() => onNavigate('login')}
            steps={[
              {
                title: 'Choose a role',
                description: 'For example Frontend Developer, Data Analyst or Python Developer.',
              },
              {
                title: 'Add your skills',
                description: 'Pick them yourself or let us read them from your resume.',
              },
              {
                title: 'See your gaps',
                description: 'Get a match score and a list of skills to learn next.',
              },
            ]}
            benefits={[
              'A match score for the role you want',
              'Skills you already have, and skills to learn',
              'Learning steps in a sensible order, with free resources',
              'Project ideas that use the skills you are missing',
            ]}
            disclaimer="The match score is worked out from the skills each role needs. It is a guide, not a hiring decision."
          />

          <section id="skill-workspace" className="space-y-6 scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {SKILL_MATRICES.map((matrix) => (
                <button
                  key={matrix.id}
                  type="button"
                  onClick={() => setSkillRole(matrix.id)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    skillRole === matrix.id
                      ? 'bg-secondary text-on-secondary'
                      : 'bg-surface border border-outline-variant text-on-surface-variant hover:bg-wash-mint'
                  }`}
                >
                  {matrix.roleTitle}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDetectSkillsFromResume}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary/15"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Read skills from my resume</span>
              </button>
              <div className="font-mono text-sm font-semibold text-secondary tabular-nums">
                Readiness: {skillSummary.doneCount} / {skillSummary.total} ({skillSummary.pct}%)
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeMatrix.categories.map((cat) => (
                <div
                  key={cat.name}
                  className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-3"
                >
                  <h3 className="font-headline text-lg font-semibold text-on-surface">
                    {cat.name}
                  </h3>
                  <div className="space-y-2">
                    {cat.skills.map((skill) => {
                      const checked = checkedSkills.includes(skill.id);
                      return (
                        <label
                          key={skill.id}
                          className={`flex items-start gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
                            checked
                              ? 'border-secondary/40 bg-wash-mint/60'
                              : 'border-outline-variant bg-surface hover:bg-surface-subtle'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSkill(skill.id)}
                            className="mt-0.5 h-4 w-4 rounded-sm accent-secondary"
                          />
                          <div className="flex-1 min-w-0">
                            <span className="block text-sm font-medium text-on-surface">
                              {skill.label}
                            </span>
                            <span className="font-mono text-[11px] text-on-surface-variant">
                              {skill.priority}
                            </span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 glass-panel rounded-2xl border border-outline-variant p-6 space-y-4">
              <div>
                <span className="font-mono text-xs text-primary font-semibold">
                  BENCHMARK BAND · {activeMatrix.targetSalary}
                </span>
                <h3 className="font-headline text-xl font-bold text-on-surface mt-1">
                  Next Study Priorities
                </h3>
              </div>

              {skillSummary.missingCore.length === 0 && skillSummary.missingOther.length === 0 ? (
                <p className="text-sm text-secondary font-medium">
                  All checklist items covered for {activeMatrix.roleTitle}. Ready for mock rounds and applications!
                </p>
              ) : (
                <div className="space-y-3">
                  {skillSummary.missingCore.length > 0 && (
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wide text-tertiary">
                        Missing Core Foundations
                      </span>
                      <ul className="mt-1.5 space-y-1.5 text-sm text-on-surface">
                        {skillSummary.missingCore.map((s) => (
                          <li key={s.id} className="font-medium">
                            • {s.label}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {skillSummary.missingOther.length > 0 && (
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                        High-Leverage Additions
                      </span>
                      <ul className="mt-1.5 space-y-1 text-xs text-on-surface-variant">
                        {skillSummary.missingOther.map((s) => (
                          <li key={s.id}>• {s.label}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Learning Resources for Missing Skills */}
                  <div className="pt-2 border-t border-outline-variant/60 space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
                      <BookOpen className="h-3.5 w-3.5" />
                      Free Learning Resources
                    </span>
                    <ul className="space-y-1.5 text-xs">
                      {[...skillSummary.missingCore, ...skillSummary.missingOther]
                        .slice(0, 3)
                        .map((s) => {
                          const res = SKILL_STUDY_RESOURCES[s.id];
                          if (!res) return null;
                          return (
                            <li key={s.id}>
                              <a
                                href={res.url}
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium text-on-surface hover:text-primary hover:underline"
                              >
                                → {res.resource}
                              </a>
                            </li>
                          );
                        })}
                    </ul>
                  </div>

                  {/* Recommended Projects for This Track */}
                  <div className="pt-2 border-t border-outline-variant/60 space-y-1.5">
                    <span className="text-xs font-semibold uppercase tracking-wide text-secondary">
                      Projects Building These Skills
                    </span>
                    <div className="space-y-1.5">
                      {(CAREER_TRACKS[skillRole]?.recommendedProjectIds || [])
                        .slice(0, 2)
                        .map((pid) => {
                          const proj = projects.find((p) => p.id === pid || p.slug === pid);
                          if (!proj) return null;
                          return (
                            <button
                              key={proj.id}
                              type="button"
                              onClick={() => onExploreProject(proj)}
                              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-left text-xs hover:border-primary/40"
                            >
                              <span className="block font-semibold text-on-surface">
                                {proj.title}
                              </span>
                              <span className="font-mono text-[11px] text-on-surface-variant">
                                {proj.stack.slice(0, 3).join(' · ')}
                              </span>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-on-primary hover:opacity-95"
              >
                <span>Find Projects Practicing These Skills</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </aside>
          </div>
          </section>

          <ToolAfterBanner
            stepLabel="After this: step 3 of 5"
            title="Show your projects"
            description="Add your projects so recruiters can see what you built."
            ctaLabel="Add a project"
            icon="project"
            onAction={() => onNavigate('projects')}
          />
        </div>
      )}

      {/* === TAB 5: OFFER & CTC COMPARATOR === */}
      {activeTab === 'ctc' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { state: offerA, setState: setOfferA, calc: offerACalc, label: 'Offer A' },
              { state: offerB, setState: setOfferB, calc: offerBCalc, label: 'Offer B' },
            ].map((item, idx) => (
              <div
                key={idx}
                className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                    {item.label}
                  </span>
                  <span className="font-mono text-sm font-semibold text-secondary tabular-nums">
                    Net After Rent: ₹{item.calc.netAfterRent.toLocaleString('en-IN')}/mo
                  </span>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-on-surface">Company &amp; Role</span>
                  <input
                    type="text"
                    value={item.state.name}
                    onChange={(e) =>
                      item.setState((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="w-full rounded-lg border border-outline-variant bg-surface px-3.5 py-2 text-sm text-on-surface"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-on-surface">Total CTC (LPA)</span>
                    <input
                      type="number"
                      step="0.2"
                      value={item.state.ctc}
                      onChange={(e) =>
                        item.setState((prev) => ({ ...prev, ctc: Math.max(1, Number(e.target.value)) }))
                      }
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 font-mono text-sm"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-on-surface">Variable (%)</span>
                    <input
                      type="number"
                      min="0"
                      max="40"
                      value={item.state.varPct}
                      onChange={(e) =>
                        item.setState((prev) => ({
                          ...prev,
                          varPct: Math.min(40, Math.max(0, Number(e.target.value))),
                        }))
                      }
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 font-mono text-sm"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-on-surface">Joining Bonus (₹)</span>
                    <input
                      type="number"
                      step="10000"
                      value={item.state.joiningBonus}
                      onChange={(e) =>
                        item.setState((prev) => ({
                          ...prev,
                          joiningBonus: Math.max(0, Number(e.target.value)),
                        }))
                      }
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 font-mono text-sm"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-on-surface">Est. Monthly Rent (₹)</span>
                    <input
                      type="number"
                      step="1000"
                      value={item.state.rentMonthly}
                      onChange={(e) =>
                        item.setState((prev) => ({
                          ...prev,
                          rentMonthly: Math.max(0, Number(e.target.value)),
                        }))
                      }
                      className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 font-mono text-sm"
                    />
                  </label>
                </div>

                <div className="pt-4 border-t border-outline-variant grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-on-surface-variant">Monthly In-Hand</span>
                    <div className="font-mono text-lg font-bold text-on-surface tabular-nums">
                      ₹{item.calc.monthlyInHand.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <span className="text-on-surface-variant">Year-1 Disposable</span>
                    <div className="font-mono text-lg font-bold text-primary tabular-nums">
                      ₹{item.calc.year1Total.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-gradient-to-r from-wash-lavender via-surface to-wash-mint border border-outline-variant p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-secondary">
                Comparison Verdict
              </span>
              <h3 className="font-headline text-xl font-bold text-on-surface mt-0.5">
                {offerBCalc.year1Total > offerACalc.year1Total
                  ? `${offerB.name} leaves ₹${(offerBCalc.year1Total - offerACalc.year1Total).toLocaleString('en-IN')} more in Year 1`
                  : `${offerA.name} leaves ₹${(offerACalc.year1Total - offerBCalc.year1Total).toLocaleString('en-IN')} more in Year 1`}
              </h3>
            </div>
            <span className="font-mono text-xs text-on-surface-variant">
              Factors New Tax Regime + PF + City Housing
            </span>
          </div>
        </section>
      )}
        </div>
      </div>
    </div>
  );
};
