export type PageRoute =
  | 'home'
  | 'dashboard'
  | 'tools'
  | 'projects'
  | 'jobs'
  | 'saved'
  | 'templates'
  | 'about'
  | 'login'
  | 'register'
  | 'admin'
  | 'admin-login';

export type AdminSection =
  | 'overview'
  | 'jobs'
  | 'jobs-create'
  | 'projects'
  | 'students'
  | 'applications'
  | 'announcements'
  | 'contacts'
  | 'settings';

export type ToolTabId =
  | 'quiz'
  | 'survival-kit'
  | 'ats'
  | 'skills'
  | 'ctc';

export type SurvivalCalcId =
  | 'cgpa'
  | 'attendance'
  | 'eligibility'
  | 'salary'
  | 'marks'
  | 'credits';

export interface StudentProject {
  id: string;
  slug?: string;
  title: string;
  tagline: string;
  domain: string;
  category:
    | 'Web Development'
    | 'AI & ML'
    | 'Full Stack'
    | 'FinTech'
    | 'HealthTech'
    | 'EdTech'
    | 'Systems';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  buildTime: string;
  stack: string[];
  author: string;
  authorInitials: string;
  campus: string;
  accentTone: 'lavender' | 'mint' | 'sky' | 'rose';
  artworkVariant:
    | 'pulsecheck'
    | 'splitflow'
    | 'studyorbit'
    | 'vectorvault'
    | 'gridsense'
    | 'querylens'
    | 'mockmesh'
    | 'hostelpass'
    | 'traceguard'
    | 'dynamic';
  summary: string;
  problemStatement: string;
  architectureHighlights: string[];
  metrics: { label: string; value: string }[];
  milestones: string[];
  upvotes: number;
  repoSlug: string;
  githubUrl?: string;
  liveDemoUrl?: string;
  authorId?: string;
  status?: 'pending' | 'approved' | 'rejected';
  featured?: boolean;
}

export interface JobListing {
  id: string;
  slug?: string;
  company: string;
  companyInitials: string;
  role: string;
  workMode: 'Remote' | 'Hybrid' | 'On-site';
  jobType: 'Internship' | 'Full-time' | 'Contract';
  compensation: string;
  ctcNumericLpa: number;
  location: string;
  deadline: string;
  skills: string[];
  batches: number[];
  degrees: string;
  minCgpa: number;
  maxBacklogs: number;
  candidateType?: string;
  qualifications?: string;
  easyApply?: boolean;
  accentTone: 'lavender' | 'mint' | 'sky' | 'rose';
  overview: string;
  responsibilities: string[];
  interviewRounds: string[];
  applicationUrl?: string;
  status?: 'active' | 'expired' | 'draft';
  featured?: boolean;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  helper: string;
  options: {
    id: string;
    label: string;
    detail: string;
    trackWeights: Record<CareerTrackId, number>;
  }[];
}

export type CareerTrackId = 'fullstack' | 'aiml' | 'backend' | 'analytics';

export interface CareerTrackResult {
  id: CareerTrackId;
  title: string;
  subtitle: string;
  summary: string;
  coreStack: string[];
  weeklyRoadmap: { week: string; focus: string; deliverable: string }[];
  recommendedProjectIds: string[];
  recommendedJobIds: string[];
}

export interface ResumeTemplate {
  id: string;
  name: string;
  targetAudience: string;
  columns: string;
  atsScoreNote: string;
  sections: { heading: string; lines: string[] }[];
  markdownSource: string;
  latexSource: string;
}

export interface InterviewTrack {
  id: string;
  label: string;
  description: string;
  questions: {
    id: string;
    prompt: string;
    companyTag: string;
    timeMinutes: number;
    keySignals: string[];
    sampleOutline: string;
  }[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: 'student' | 'admin';
  accountStatus: 'active' | 'suspended';
  college: string;
  branch: string;
  graduationYear: number;
  cgpa: number;
  backlogs: number;
  bio: string;
  skillsChecked: string[];
  savedJobIds: string[];
  savedProjectIds: string[];
  interviewNotes: Record<string, string>;
  createdAt?: string;
}

export interface ApplicationRecord {
  id: string;
  studentId: string;
  jobId: string;
  status: 'applied' | 'shortlisted' | 'interviewing' | 'rejected' | 'offered';
  note: string;
  appliedAt: string;
  job?: JobListing | null;
  student?: AuthUser | null;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  description: string;
  category: 'Placement Drive' | 'Workshop' | 'Platform Update' | 'Deadline Alert';
  published: boolean;
  createdAt: string;
}

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  roleType: 'student' | 'tpo' | 'recruiter';
  subject: string;
  message: string;
  status: 'new' | 'in_review' | 'resolved';
  adminNote: string;
  createdAt: string;
}

export interface QuizResultRecord {
  id: string;
  studentId: string;
  answers: Record<string, string>;
  recommendedTrack: CareerTrackId;
  scores: Record<string, number>;
  topScore: number;
  aiAdvice: string;
  createdAt: string;
}

export interface SavedResumeRecord {
  id: string;
  fileName: string;
  fileUrl: string;
  targetRole: string;
  analysisResults: AtsAnalysisResult;
  createdAt: string;
}

export interface AtsAnalysisResult {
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

export interface InterviewFeedbackResult {
  mode: 'gemini' | 'heuristic';
  score: number;
  verdict: string;
  coveredSignals: string[];
  missedSignals: string[];
  coachingTip: string;
  suggestedOpening: string;
}

