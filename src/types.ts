export type PageRoute =
  | 'home'
  | 'tools'
  | 'projects'
  | 'jobs'
  | 'templates'
  | 'about'
  | 'login'
  | 'register';

export type ToolTabId =
  | 'career-twin'
  | 'roadmap'
  | 'skills'
  | 'tracker'
  | 'quiz'
  | 'ats'
  | 'survival-kit'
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
    | 'traceguard';
  summary: string;
  problemStatement: string;
  architectureHighlights: string[];
  metrics: { label: string; value: string }[];
  milestones: string[];
  upvotes: number;
  repoSlug: string;
  featured?: boolean;
}

export interface JobListing {
  id: string;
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
