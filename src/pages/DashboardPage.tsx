import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  FileCheck2,
  FolderKanban,
  GraduationCap,
  Lightbulb,
  LoaderCircle,
  Search,
  Sparkles,
  Target,
  UserRound,
} from 'lucide-react';
import { CAREER_TRACKS, SKILL_MATRICES } from '../data/careerData';
import { StudentActivityLogs } from '../components/StudentActivityLogs';
import { api, ApiError } from '../services/api';
import type {
  ApplicationRecord,
  AuthUser,
  JobListing,
  PageRoute,
  QuizResultRecord,
  SavedResumeRecord,
  StudentProject,
  SurvivalCalcId,
  ToolTabId,
} from '../types';

interface DashboardPageProps {
  currentUser: AuthUser;
  jobs: JobListing[];
  projects: StudentProject[];
  applications: ApplicationRecord[];
  savedJobCount: number;
  savedProjectCount: number;
  onNavigate: (
    page: PageRoute,
    toolTab?: ToolTabId,
    calcId?: SurvivalCalcId,
    templateTab?: 'templates' | 'interviews'
  ) => void;
  onInspectJob: (job: JobListing) => void;
  onExploreProject: (project: StudentProject) => void;
  onNotify: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

const QUICK_LINKS: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  page: PageRoute;
  tab?: ToolTabId;
  templateTab?: 'templates' | 'interviews';
}[] = [
  { label: 'Career Discovery', icon: Compass, page: 'tools', tab: 'quiz' },
  { label: 'Skill Intelligence', icon: Lightbulb, page: 'tools', tab: 'skills' },
  { label: 'Resume Analyzer', icon: FileCheck2, page: 'tools', tab: 'ats' },
  { label: 'Resume Builder', icon: FileCheck2, page: 'templates' },
  { label: 'Placement Prep', icon: BookOpen, page: 'templates', templateTab: 'interviews' },
  { label: 'Jobs', icon: Briefcase, page: 'jobs' },
  { label: 'Internships', icon: Briefcase, page: 'jobs' },
  { label: 'Projects', icon: FolderKanban, page: 'projects' },
  { label: 'Campus Placements', icon: GraduationCap, page: 'jobs' },
  { label: 'Marketplace', icon: FolderKanban, page: 'projects' },
  { label: 'College Survival Kit', icon: Target, page: 'tools', tab: 'survival-kit' },
  { label: 'Saved Items', icon: Bookmark, page: 'saved' },
  { label: 'Profile', icon: UserRound, page: 'login' },
];

const PATH_STEPS = [
  { label: 'Discover', title: 'Find your career path', page: 'tools' as const, tab: 'quiz' as const },
  { label: 'Learn', title: 'Check your skills', page: 'tools' as const, tab: 'skills' as const },
  { label: 'Build', title: 'Show your projects', page: 'projects' as const },
  { label: 'Prepare', title: 'Get your resume ready', page: 'tools' as const, tab: 'ats' as const },
  { label: 'Apply', title: 'Find internships and jobs', page: 'jobs' as const },
];

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  currentUser,
  jobs,
  projects,
  applications,
  savedJobCount,
  savedProjectCount,
  onNavigate,
  onInspectJob,
  onExploreProject,
  onNotify,
}) => {
  const [quizHistory, setQuizHistory] = useState<QuizResultRecord[]>([]);
  const [savedResumes, setSavedResumes] = useState<SavedResumeRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [twinAdvice, setTwinAdvice] = useState<{
    mode: 'gemini' | 'heuristic';
    personalizedTip: string;
    focusNext: string[];
  } | null>(null);
  const [twinLoading, setTwinLoading] = useState(false);

  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    const [quizResult, resumeResult] = await Promise.allSettled([
      api.student.getQuizHistory(),
      api.student.getResumes(),
    ]);
    if (quizResult.status === 'fulfilled') {
      setQuizHistory(quizResult.value.results);
    } else {
      onNotify(
        quizResult.reason instanceof ApiError
          ? quizResult.reason.message
          : 'Could not load career discovery history.',
        'error'
      );
    }
    if (resumeResult.status === 'fulfilled') {
      setSavedResumes(resumeResult.value.resumes);
    } else {
      onNotify(
        resumeResult.reason instanceof ApiError
          ? resumeResult.reason.message
          : 'Could not load resume analysis history.',
        'error'
      );
    }
    setHistoryLoading(false);
  }, [currentUser.id, onNotify]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const ownedProjects = useMemo(
    () => projects.filter((project) => project.authorId === currentUser.id),
    [projects, currentUser.id]
  );
  const latestQuiz = quizHistory[0];
  const careerTrack = latestQuiz ? CAREER_TRACKS[latestQuiz.recommendedTrack] : null;
  const skillMatrix = careerTrack
    ? SKILL_MATRICES.find((matrix) => matrix.id === careerTrack.id)
    : null;
  const trackSkills = skillMatrix?.categories.flatMap((category) => category.skills) || [];
  const checkedSkills = new Set(currentUser.skillsChecked);
  const skillMatchPercent = trackSkills.length
    ? Math.round(
        (trackSkills.filter((skill) => checkedSkills.has(skill.id)).length / trackSkills.length) *
          100
      )
    : 0;
  const missingSkills = trackSkills
    .filter((skill) => !checkedSkills.has(skill.id))
    .slice(0, 3);
  const interviewNotesCount = Object.values(currentUser.interviewNotes).filter((note) =>
    note.trim()
  ).length;
  const applicationStages: ApplicationRecord['status'][] = [
    'applied',
    'shortlisted',
    'interviewing',
    'offered',
    'rejected',
  ];
  const stageCounts = applicationStages.map((status) => ({
    status,
    count: applications.filter((application) => application.status === status).length,
  }));

  const generateTwinAdvice = async () => {
    if (!careerTrack) {
      onNavigate('tools', 'quiz');
      return;
    }

    setTwinLoading(true);
    try {
      const skillNames = SKILL_MATRICES.flatMap((matrix) =>
        matrix.categories.flatMap((category) => category.skills)
      )
        .filter((skill) => checkedSkills.has(skill.id))
        .map((skill) => skill.label);
      const result = await api.ai.careerRecommendation({
        trackTitle: careerTrack.title,
        trackSummary: careerTrack.summary,
        cgpa: currentUser.cgpa,
        skills: [...new Set(skillNames)],
      });
      setTwinAdvice(result.advice);
    } catch (error) {
      onNotify(
        error instanceof ApiError ? error.message : 'Could not generate your Career Twin advice.',
        'error'
      );
    } finally {
      setTwinLoading(false);
    }
  };

  const stepDone = [
    quizHistory.length > 0,
    currentUser.skillsChecked.length > 3,
    ownedProjects.length > 0,
    savedResumes.length > 0,
    applications.length > 0,
  ];
  const completedSteps = stepDone.filter(Boolean).length;
  const profileFields = [
    currentUser.fullName,
    currentUser.email,
    currentUser.college,
    currentUser.branch,
    currentUser.bio,
  ];
  const completionPercent = Math.round(
    (profileFields.filter((field) => field.trim().length > 0).length / profileFields.length) * 100
  );
  const nextStepIndex = stepDone.findIndex((done) => !done);
  const firstName = currentUser.fullName.trim().split(/\s+/)[0] || 'there';

  return (
    <div className="mx-auto max-w-[1320px] space-y-7">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            {greeting()}, {firstName}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            You have finished {completedSteps} of 5 steps in your career journey.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadHistory()}
          className="inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700"
        >
          <LoaderCircle className="h-3.5 w-3.5" />
          Refresh
        </button>
      </section>

      <StudentActivityLogs />

      <section aria-label="Career intelligence" className="space-y-4">
        <div className="grid gap-4 xl:grid-cols-2">
          <article className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-blue-700">
                  <Sparkles className="h-3 w-3" />
                  AI Career Twin
                </span>
                <h3 className="mt-3 font-display text-xl font-bold text-slate-900">
                  Your personalized career co-pilot
                </h3>
              </div>
              {careerTrack && (
                <span className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700">
                  {careerTrack.title}
                </span>
              )}
            </div>
            {twinAdvice ? (
              <div className="mt-4 space-y-3">
                <p className="text-sm leading-relaxed text-slate-700">{twinAdvice.personalizedTip}</p>
                <div className="rounded-xl border border-blue-100 bg-white/80 p-3.5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">Your next best moves</span>
                    <span className="text-[10px] font-semibold uppercase text-blue-600">
                      {twinAdvice.mode === 'gemini' ? 'Gemini AI' : 'Personalized guidance'}
                    </span>
                  </div>
                  <ul className="space-y-2">
                    {twinAdvice.focusNext.map((item, index) => (
                      <li key={`${index}-${item}`} className="flex gap-2 text-xs text-slate-600">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
                {careerTrack
                  ? 'Get guidance shaped by your target role, CGPA, and checked skills.'
                  : 'Take the Career Discovery quiz to set your target role and unlock tailored guidance.'}
              </p>
            )}
            <button
              type="button"
              disabled={twinLoading || historyLoading}
              onClick={() => void generateTwinAdvice()}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {twinLoading && <LoaderCircle className="h-3.5 w-3.5 animate-spin" />}
              {twinLoading
                ? 'Building your guidance...'
                : careerTrack
                  ? twinAdvice
                    ? 'Refresh my Career Twin'
                    : 'Generate my Career Twin'
                  : 'Start Career Discovery'}
              {!twinLoading && <ArrowRight className="h-3.5 w-3.5" />}
            </button>
          </article>

          <article className="rounded-2xl border border-blue-100 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wide text-indigo-600">
                  Career Roadmap
                </span>
                <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                  {careerTrack ? `Your path to ${careerTrack.title}` : 'Build your six-week plan'}
                </h3>
              </div>
              {careerTrack && (
                <button
                  type="button"
                  onClick={() => onNavigate('tools', 'quiz')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                >
                  Full roadmap <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            {careerTrack ? (
              <div className="mt-4 space-y-3">
                {careerTrack.weeklyRoadmap.map((step, index) => (
                  <div key={step.week} className="flex gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-indigo-50 text-[10px] font-bold text-indigo-700">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-indigo-600">
                        {step.week}
                      </span>
                      <p className="text-xs font-semibold text-slate-800">{step.focus}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                        {step.deliverable}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-xl bg-slate-50 p-4">
                <p className="text-sm text-slate-600">
                  Discover your best-fit track to get a focused learning and project roadmap.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('tools', 'quiz')}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                >
                  Take the 5-question quiz <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </article>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <button
            type="button"
            onClick={() => onNavigate('tools', 'skills')}
            className="rounded-2xl border border-blue-100 bg-white p-5 text-left transition hover:border-blue-300 hover:shadow-sm"
          >
            <span className="flex items-start justify-between gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-700">
                <Lightbulb className="h-5 w-5" />
              </span>
              {careerTrack && (
                <span className="text-lg font-bold text-slate-900">{skillMatchPercent}%</span>
              )}
            </span>
            <span className="mt-3 block font-display text-base font-bold text-slate-900">
              Skill Gap Analyzer
            </span>
            <span className="mt-1 block text-xs leading-relaxed text-slate-600">
              {careerTrack
                ? missingSkills.length
                  ? `Next to learn: ${missingSkills.map((skill) => skill.label).join(', ')}.`
                  : `Your ${careerTrack.title} checklist is looking strong. Keep validating skills with projects.`
                : 'Compare your skills against the roles you want and find what to learn next.'}
            </span>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
              Analyze role readiness <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('templates', undefined, undefined, 'interviews')}
            className="rounded-2xl border border-blue-100 bg-white p-5 text-left transition hover:border-blue-300 hover:shadow-sm"
          >
            <span className="flex items-start justify-between gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                <BookOpen className="h-5 w-5" />
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {interviewNotesCount} saved {interviewNotesCount === 1 ? 'answer' : 'answers'}
              </span>
            </span>
            <span className="mt-3 block font-display text-base font-bold text-slate-900">
              AI Mock Interviews
            </span>
            <span className="mt-1 block text-xs leading-relaxed text-slate-600">
              Practise role-based questions, use a timed drill, and get AI feedback on your answer.
            </span>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
              Start a practice round <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </section>

      <section aria-labelledby="quick-links-heading">
        <div className="mb-3 flex items-center justify-between">
          <h3 id="quick-links-heading" className="font-display text-lg font-bold text-slate-900">
            Everything in Career Nest
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('jobs')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
          >
            Explore jobs <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.page, item.tab, undefined, item.templateTab)}
                className="group flex min-h-[92px] flex-col items-center justify-center gap-2 rounded-2xl border border-blue-100 bg-white p-3 text-center transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-sm"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-blue-100 bg-white text-blue-600 transition group-hover:bg-blue-50">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-slate-700">{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-blue-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
              <UserRound className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-base font-bold text-slate-900">
                Complete your placement profile
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Add your education and skills so you can find more relevant placement opportunities.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <div
                  className="h-2 w-full max-w-[285px] overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-label="Career journey completion"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={completionPercent}
                >
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all"
                    style={{ width: `${completionPercent}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-slate-600">{completionPercent}%</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Update profile <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {nextStepIndex >= 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-slate-900">Your next step</h3>
            <span className="text-xs font-medium text-slate-500">
              Step {nextStepIndex + 1} of 5
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              onNavigate(
                PATH_STEPS[nextStepIndex].page,
                PATH_STEPS[nextStepIndex].tab
              )
            }
            className="flex w-full flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-200 bg-white p-5 text-left hover:border-blue-400"
          >
            <span>
              <span className="block text-[11px] font-semibold text-blue-600">
                Step {nextStepIndex + 1} of 5. Your career journey starts here
              </span>
              <span className="mt-1 block font-display text-base font-bold text-slate-900">
                {PATH_STEPS[nextStepIndex].title}
              </span>
              <span className="mt-1 block text-xs text-slate-600">
                Take one small step toward getting ready for your next role.
              </span>
            </span>
            <span className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white">
              Start now <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-slate-900">Your progress</h3>
          <span className="text-xs text-slate-500">A few steps from college to your first job</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {PATH_STEPS.map((step, index) => (
            <button
              key={step.label}
              type="button"
              onClick={() => onNavigate(step.page, step.tab)}
              className={`rounded-2xl border bg-white p-4 text-left transition hover:border-blue-300 ${
                stepDone[index] ? 'border-blue-300' : 'border-blue-100'
              }`}
            >
              <span className="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
                {stepDone[index] ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-blue-600" />
                ) : (
                  <span className="grid h-4 w-4 place-items-center rounded-full border border-blue-200 text-[10px] text-blue-600">
                    {index + 1}
                  </span>
                )}
                Step {index + 1}: {step.label}
              </span>
              <span className="mt-2 block text-sm font-semibold text-slate-900">{step.title}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-slate-900">Latest jobs</h3>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              See all
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {jobs.slice(0, 4).map((job) => (
              <button
                key={job.id}
                type="button"
                onClick={() => onInspectJob(job)}
                className="rounded-2xl border border-blue-100 bg-white p-4 text-left hover:border-blue-300"
              >
                <span className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-xs font-bold text-blue-700">
                    {job.companyInitials}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-slate-900">{job.role}</span>
                    <span className="mt-0.5 block truncate text-xs text-slate-500">{job.company}</span>
                  </span>
                </span>
                <span className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{job.workMode} · {job.jobType}</span>
                  <span>{job.compensation || 'View details'}</span>
                </span>
              </button>
            ))}
            {jobs.length === 0 && (
              <p className="col-span-full rounded-2xl border border-blue-100 bg-white p-6 text-sm text-slate-500">
                No jobs are available right now.
              </p>
            )}
          </div>
        </section>

        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-slate-900">Placement Tracker</h3>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              See all <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="min-h-[152px] rounded-2xl border border-blue-100 bg-white p-4">
            {applications.length > 0 && (
              <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {stageCounts.map(({ status, count }) => (
                  <div key={status} className="rounded-xl bg-slate-50 px-3 py-2">
                    <span className="block text-lg font-bold capitalize text-slate-900">{count}</span>
                    <span className="text-[10px] font-medium capitalize text-slate-500">{status}</span>
                  </div>
                ))}
              </div>
            )}
            {applications.length > 0 ? (
              <div className="space-y-2">
                {applications.slice(0, 4).map((application) => (
                  <div
                    key={application.id}
                    className="flex items-center justify-between gap-3 border-b border-slate-100 py-2 last:border-0"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-slate-900">
                        {application.job?.role || 'Job application'}
                      </span>
                      <span className="block truncate text-xs text-slate-500">
                        {application.job?.company || 'Career Nest'}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold capitalize text-blue-700">
                      {application.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-full min-h-[120px] flex-col items-center justify-center text-center">
                <Briefcase className="h-6 w-6 text-slate-300" />
                <p className="mt-2 text-sm font-semibold text-slate-800">No applications yet</p>
                <p className="mt-1 text-xs text-slate-500">Apply to a job to track it here.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('jobs')}
                  className="mt-3 rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Find jobs
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-slate-900">New projects</h3>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="text-xs font-semibold text-blue-600 hover:text-blue-800"
          >
            See all
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {projects.slice(0, 4).map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onExploreProject(project)}
              className="rounded-2xl border border-blue-100 bg-white p-4 text-left hover:border-blue-300"
            >
              <FolderKanban className="h-4 w-4 text-blue-600" />
              <span className="mt-2 block line-clamp-2 text-sm font-semibold text-slate-900">
                {project.title}
              </span>
              <span className="mt-1 block text-xs text-slate-500">{project.category} · {project.difficulty}</span>
            </button>
          ))}
          {projects.length === 0 && (
            <p className="col-span-full rounded-2xl border border-blue-100 bg-white p-6 text-sm text-slate-500">
              No projects have been published yet.
            </p>
          )}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className="rounded-2xl border border-blue-100 bg-white p-5 text-left hover:border-blue-300"
        >
          <FolderKanban className="h-4 w-4 text-blue-600" />
          <span className="mt-2 block text-sm text-slate-600">My projects</span>
          <span className="mt-1 block text-2xl font-bold text-slate-900">{ownedProjects.length}</span>
          <span className="mt-1 block text-xs text-slate-500">Projects submitted by you</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('tools', 'ats')}
          className="rounded-2xl border border-blue-100 bg-white p-5 text-left hover:border-blue-300"
        >
          <FileCheck2 className="h-4 w-4 text-blue-600" />
          <span className="mt-2 block text-sm text-slate-600">Resume score (ATS)</span>
          {historyLoading ? (
            <span className="mt-2 block text-sm text-slate-400">Loading saved analyses…</span>
          ) : savedResumes[0] ? (
            <span className="mt-1 block text-2xl font-bold text-slate-900">
              {savedResumes[0].analysisResults.score}/100
            </span>
          ) : (
            <span className="mt-1 block text-sm font-semibold text-slate-800">No resume uploaded</span>
          )}
          <span className="mt-1 block text-xs text-slate-500">
            {savedResumes.length > 0 ? `${savedResumes.length} saved analyses` : 'Analyze your resume'}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('saved')}
          className="rounded-2xl border border-blue-100 bg-white p-5 text-left hover:border-blue-300"
        >
          <Sparkles className="h-4 w-4 text-blue-600" />
          <span className="mt-2 block text-sm text-slate-600">Saved opportunities</span>
          <span className="mt-1 block text-2xl font-bold text-slate-900">
            {savedJobCount + savedProjectCount}
          </span>
          <span className="mt-1 block text-xs text-slate-500">
            {savedJobCount} jobs · {savedProjectCount} projects
          </span>
        </button>
      </section>

      <button
        type="button"
        onClick={() => onNavigate('jobs')}
        className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
      >
        <Search className="h-4 w-4" />
        Search internships and jobs
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
};
