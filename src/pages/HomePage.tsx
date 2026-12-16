import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Bell, Bookmark, ThumbsUp } from 'lucide-react';
import { SURVIVAL_PREVIEWS } from '../data/careerData';
import type {
  AnnouncementItem,
  JobListing,
  PageRoute,
  StudentProject,
  SurvivalCalcId,
  ToolTabId,
} from '../types';

interface HomePageProps {
  projects: StudentProject[];
  jobs: JobListing[];
  announcements?: AnnouncementItem[];
  savedJobIds: string[];
  userCgpa: number;
  onChangeUserCgpa: (cgpa: number) => void;
  onToggleSaveJob: (id: string) => void;
  onNavigate: (
    page: PageRoute,
    toolTab?: ToolTabId,
    calcId?: SurvivalCalcId,
    templateTab?: 'templates' | 'interviews'
  ) => void;
  onStartCareerDiscovery: () => void;
  onOpenSearch: (initialQuery?: string) => void;
  onInspectJob: (job: JobListing) => void;
  onExploreProject: (project: StudentProject) => void;
}

const STEPS = [
  {
    step: 'Step 1: Discover',
    title: 'Find your career path',
    description: 'Answer a few questions and get a roadmap made for you.',
    onClickAction: (
      _onNavigate: HomePageProps['onNavigate'],
      onStartCareerDiscovery: () => void
    ) => onStartCareerDiscovery(),
  },
  {
    step: 'Step 2: Learn',
    title: 'Check your skills',
    description: 'Pick a job role and see which skills you still need.',
    onClickAction: (onNavigate: HomePageProps['onNavigate']) => onNavigate('tools', 'skills'),
  },
  {
    step: 'Step 3: Build',
    title: 'Show your projects',
    description: 'Add your projects so recruiters can see what you built.',
    onClickAction: (onNavigate: HomePageProps['onNavigate']) => onNavigate('projects'),
  },
  {
    step: 'Step 4: Prepare',
    title: 'Get your resume and interviews ready',
    description: 'Check your resume score and practise common interview questions.',
    onClickAction: (onNavigate: HomePageProps['onNavigate']) => onNavigate('tools', 'ats'),
  },
  {
    step: 'Step 5: Apply',
    title: 'Apply for jobs',
    description: 'Find internships and fresher jobs, then track every application.',
    onClickAction: (onNavigate: HomePageProps['onNavigate']) => onNavigate('jobs'),
  },
];

const SURVIVAL_TABS: { id: SurvivalCalcId; label: string }[] = [
  { id: 'attendance', label: 'Attendance' },
  { id: 'cgpa', label: 'CGPA / SGPA' },
  { id: 'eligibility', label: 'Placement eligibility' },
  { id: 'salary', label: 'Salary in hand' },
  { id: 'marks', label: 'Marks and percentage' },
];

function handleSpotlightMove(e: React.PointerEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--x', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--y', `${e.clientY - rect.top}px`);
}

const HERO_LINE_ONE = ['Build', 'your', 'skills.'];
const HERO_LINE_TWO = ['Prepare', 'for', 'placements.'];

export const HomePage: React.FC<HomePageProps> = ({
  projects,
  jobs,
  announcements = [],
  savedJobIds,
  onToggleSaveJob,
  onNavigate,
  onStartCareerDiscovery,
  onInspectJob,
  onExploreProject,
}) => {
  const [activeCalc, setActiveCalc] = useState<SurvivalCalcId>('attendance');

  const toolCards: {
    id: string;
    title: string;
    description: string;
    cta: string;
    onClick: () => void;
  }[] = [
    {
      id: 'discovery',
      title: 'Career Discovery',
      description: 'Answer a few questions and get a personal roadmap.',
      cta: 'Take the quiz',
      onClick: onStartCareerDiscovery,
    },
    {
      id: 'skills',
      title: 'Skill Intelligence',
      description: 'Pick a job role and see which skills you still need.',
      cta: 'Check my skills',
      onClick: () => onNavigate('tools', 'skills'),
    },
    {
      id: 'projects',
      title: 'Projects',
      description: 'Show your projects or explore what other students built.',
      cta: 'Browse projects',
      onClick: () => onNavigate('projects'),
    },
    {
      id: 'ats',
      title: 'ATS Resume Analyzer',
      description: 'Upload your resume and get clear tips to improve it.',
      cta: 'Check my resume',
      onClick: () => onNavigate('tools', 'ats'),
    },
    {
      id: 'prep',
      title: 'Placement Preparation',
      description: 'Practise common interview questions for your role.',
      cta: 'Start practising',
      onClick: () => onNavigate('templates', undefined, undefined, 'interviews'),
    },
    {
      id: 'templates',
      title: 'Resume Templates',
      description: 'Download a clean resume format and fill it in.',
      cta: 'See templates',
      onClick: () => onNavigate('templates'),
    },
    {
      id: 'jobs',
      title: 'Jobs',
      description: 'Internships and fresher jobs with clear eligibility.',
      cta: 'Find jobs',
      onClick: () => onNavigate('jobs'),
    },
  ];

  const activeJobsFirst = [
    ...jobs.filter(
      (j) => j.status !== 'expired' && !j.deadline.toLowerCase().includes('expired')
    ),
    ...jobs.filter(
      (j) => j.status === 'expired' || j.deadline.toLowerCase().includes('expired')
    ),
  ];
  const featuredJobs = activeJobsFirst.slice(0, 3);
  const featuredProjects = projects.slice(0, 3);
  const survivalPreview = SURVIVAL_PREVIEWS[activeCalc];

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-careernest-works');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="mx-auto w-[min(1100px,calc(100%-40px))]">
      {/* === 1. HERO SECTION === */}
      <header className="pt-[136px] sm:pt-[168px] pb-[64px] text-center">
        <h1 className="font-display font-bold text-[clamp(40px,6.8vw,80px)] leading-[1.04] tracking-[-0.035em] text-on-surface text-balance">
          <span className="inline-flex flex-wrap justify-center gap-x-[0.26em]">
            {HERO_LINE_ONE.map((word, idx) => (
              <span
                key={word}
                className="inline-block overflow-hidden align-bottom pb-[0.08em]"
              >
                <motion.span
                  initial={{ y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: 0.85,
                    delay: 0.14 + idx * 0.07,
                    ease: [0.2, 0.8, 0.2, 1],
                  }}
                  className="inline-block"
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </span>
          <br />
          <span className="inline-flex flex-wrap justify-center gap-x-[0.26em]">
            {HERO_LINE_TWO.map((word, idx) => (
              <span
                key={word}
                className="inline-block overflow-hidden align-bottom pb-[0.08em]"
              >
                <motion.span
                  initial={{ y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: 0.85,
                    delay: 0.36 + idx * 0.07,
                    ease: [0.2, 0.8, 0.2, 1],
                  }}
                  className="inline-block hero-grad-text"
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.56, ease: [0.2, 0.8, 0.2, 1] }}
          className="mx-auto mt-6 mb-9 max-w-[600px] text-[16px] sm:text-[18px] leading-[1.6] text-on-surface-variant text-pretty"
        >
          Find your career path, check your skills, improve your resume and apply for
          jobs. Free for students.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.68, ease: [0.2, 0.8, 0.2, 1] }}
          className="flex flex-wrap items-center justify-center gap-3.5"
        >
          <button
            type="button"
            onClick={onStartCareerDiscovery}
            className="btn-aurora-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold whitespace-nowrap shrink-0"
          >
            <span>Get started free</span>
            <span aria-hidden="true">→</span>
          </button>
          <button
            type="button"
            onClick={scrollToHowItWorks}
            className="btn-aurora-glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold whitespace-nowrap shrink-0"
          >
            <span>See how it works</span>
          </button>
        </motion.div>
      </header>

      {/* Campus Announcements Strip (when published) */}
      {announcements.length > 0 && (
        <section className="mb-4">
          <div className="glass-card rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Bell className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 text-xs sm:text-sm">
                <span className="font-mono text-[11px] font-semibold text-primary uppercase mr-2">
                  {announcements[0].category}
                </span>
                <span className="font-semibold text-on-surface">{announcements[0].title}</span>
                <span className="hidden md:inline text-on-surface-variant ml-2">
                  — {announcements[0].description}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="text-xs font-semibold text-primary hover:underline shrink-0"
            >
              View drives →
            </button>
          </div>
        </section>
      )}

      {/* === 2. HOW CAREER NEST WORKS (5 STEPS) === */}
      <section
        id="how-careernest-works"
        className="py-[56px] sm:py-[72px] scroll-mt-24"
      >
        <div className="mb-9">
          <h2 className="font-display font-bold text-[clamp(30px,4.4vw,46px)] leading-[1.1] tracking-[-0.03em] text-on-surface text-balance">
            How Career Nest works
          </h2>
          <p className="mt-2.5 text-[16px] text-on-surface-variant">
            Five steps from college to your first job.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {STEPS.map((item, idx) => (
            <motion.button
              key={item.step}
              type="button"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{
                duration: 0.65,
                delay: idx * 0.06,
                ease: [0.2, 0.8, 0.2, 1],
              }}
              onPointerMove={handleSpotlightMove}
              onClick={() => item.onClickAction(onNavigate, onStartCareerDiscovery)}
              className="spotlight-card glass-card rounded-[24px] p-6 text-left flex flex-col justify-between group"
            >
              <div>
                <span className="text-[12.5px] font-semibold text-primary">
                  {item.step}
                </span>
                <h3 className="mt-2 font-display text-[19px] font-bold leading-snug text-on-surface group-hover:text-primary transition-colors">
                  {item.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-on-surface-variant">
                  {item.description}
                </p>
              </div>
              <span className="mt-5 inline-block text-[13px] font-semibold text-primary">
                Open →
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* === 3. ALL TOOLS & COLLEGE SURVIVAL KIT === */}
      <section id="home-tools" className="py-[56px] sm:py-[72px] scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
          <div>
            <h2 className="font-display font-bold text-[clamp(30px,4.4vw,46px)] leading-[1.1] tracking-[-0.03em] text-on-surface text-balance">
              All tools
            </h2>
            <p className="mt-2.5 text-[16px] text-on-surface-variant">
              Each tool does one job. Start with any of them.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tools', 'quiz')}
            className="text-[15px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
          >
            Open toolkit workspace →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {toolCards.map((tool, idx) => (
            <motion.div
              key={tool.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{
                duration: 0.65,
                delay: (idx % 4) * 0.06,
                ease: [0.2, 0.8, 0.2, 1],
              }}
              onPointerMove={handleSpotlightMove}
              className="spotlight-card glass-card rounded-[24px] p-6 flex flex-col justify-between"
            >
              <div>
                <h3 className="font-display text-[20px] font-bold text-on-surface">
                  {tool.title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-on-surface-variant">
                  {tool.description}
                </p>
              </div>
              <button
                type="button"
                onClick={tool.onClick}
                className="mt-5 w-fit text-[14px] font-semibold text-primary hover:underline whitespace-nowrap"
              >
                {tool.cta} →
              </button>
            </motion.div>
          ))}

          {/* College Survival Kit Featured Glass Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.7, delay: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
            onPointerMove={handleSpotlightMove}
            className="spotlight-card glass-card rounded-[24px] p-6 sm:col-span-2 lg:col-span-4 mt-2"
          >
            <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6 items-center">
              <div>
                <h3 className="font-display text-[24px] sm:text-[26px] font-bold text-on-surface">
                  College Survival Kit
                </h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-on-surface-variant max-w-xl">
                  Your college life, simplified. Attendance, CGPA, placement eligibility,
                  marks and salary calculators.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {SURVIVAL_TABS.map((tab) => {
                    const active = activeCalc === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveCalc(tab.id)}
                        className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-all duration-200 whitespace-nowrap shrink-0 ${
                          active
                            ? 'text-white shadow-[0_10px_20px_-8px_#6c63ff]'
                            : 'bg-white/80 border border-outline-variant text-on-surface-variant hover:text-primary'
                        }`}
                        style={
                          active
                            ? { background: 'linear-gradient(135deg, #6c63ff, #8f86ff)' }
                            : undefined
                        }
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-[20px] bg-white/75 border border-outline-variant p-5 flex flex-col justify-between">
                <motion.div
                  key={survivalPreview.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                >
                  <span className="text-[12.5px] font-semibold text-on-surface-variant">
                    {survivalPreview.title}
                  </span>
                  <div className="mt-1 font-display text-[34px] font-bold tracking-[-0.03em] text-primary tabular-nums">
                    {survivalPreview.metric}
                  </div>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-on-surface-variant">
                    {survivalPreview.note}
                  </p>
                </motion.div>

                <button
                  type="button"
                  onClick={() => onNavigate('tools', 'survival-kit', activeCalc)}
                  className="mt-4 w-fit text-[13.5px] font-semibold text-primary hover:underline whitespace-nowrap"
                >
                  Open {survivalPreview.shortLabel} calculator →
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* === 4. LATEST JOBS AND INTERNSHIPS === */}
      <section id="home-jobs" className="py-[56px] sm:py-[72px] scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
          <div>
            <h2 className="font-display font-bold text-[clamp(30px,4.4vw,46px)] leading-[1.1] tracking-[-0.03em] text-on-surface text-balance">
              Latest jobs and internships
            </h2>
            <p className="mt-2.5 text-[16px] text-on-surface-variant">
              For freshers and students, with clear eligibility.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('jobs')}
            className="text-[15px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
          >
            See all jobs →
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {featuredJobs.map((job, idx) => {
            const saved = savedJobIds.includes(job.id);
            const logoClass =
              idx % 3 === 1
                ? 'bg-[#d9f6ec] text-secondary'
                : idx % 3 === 2
                ? 'bg-[#ffe9e1] text-tertiary'
                : 'bg-[#e8e6ff] text-primary';

            const visibleSkills = job.skills.slice(0, 4);
            const extraSkillsCount = Math.max(0, job.skills.length - visibleSkills.length);
            const workModeLabel = job.workMode === 'On-site' ? 'Onsite' : job.workMode;

            return (
              <motion.article
                key={job.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{
                  duration: 0.65,
                  delay: idx * 0.08,
                  ease: [0.2, 0.8, 0.2, 1],
                }}
                onPointerMove={handleSpotlightMove}
                className="spotlight-card glass-card rounded-[24px] p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`grid h-12 w-12 shrink-0 place-items-center rounded-[15px] font-display text-[15px] font-bold ${logoClass}`}
                      >
                        {job.companyInitials}
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[13px] font-semibold text-on-surface-variant truncate">
                          {job.company}
                        </span>
                        <h3 className="font-display text-[18px] font-bold leading-snug text-on-surface">
                          {job.role}
                        </h3>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleSaveJob(job.id)}
                      aria-label={`Save ${job.role}`}
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        saved
                          ? 'border-primary/40 bg-primary/10 text-primary'
                          : 'border-outline-variant bg-white/70 text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={saved ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>

                  {/* Clean unboxed metadata row */}
                  <div className="mt-4 text-[13px] font-medium text-on-surface-variant leading-relaxed">
                    <span className="text-on-surface font-semibold">{workModeLabel}</span>
                    {job.compensation ? (
                      <>
                        {' · '}
                        <span className="text-secondary font-semibold tabular-nums">
                          {job.compensation}
                        </span>
                      </>
                    ) : null}
                    {' · '}
                    <span>{job.location}</span>
                    <span className="block mt-1 text-[12.5px] text-outline">
                      {job.deadline}
                    </span>
                  </div>

                  {/* Skills clean text line */}
                  <p className="mt-3.5 text-[12.5px] font-mono text-on-surface-variant leading-relaxed">
                    {visibleSkills.join(' · ')}
                    {extraSkillsCount > 0 ? ` · +${extraSkillsCount} more` : ''}
                  </p>

                  {/* Eligibility Summary */}
                  <div className="mt-4 pt-4 border-t border-outline-variant space-y-1 text-[12.5px] text-on-surface-variant">
                    <div className="font-semibold text-on-surface">Eligibility</div>
                    <div>
                      Eligible Batches:{' '}
                      <span className="text-on-surface font-medium tabular-nums">
                        {job.batches.join(', ')}
                      </span>
                    </div>
                    {job.candidateType && (
                      <div>
                        Candidate Type:{' '}
                        <span className="text-on-surface font-medium">
                          {job.candidateType}
                        </span>
                      </div>
                    )}
                    <div>
                      Qualifications:{' '}
                      <span className="text-on-surface font-medium">
                        {job.qualifications || job.degrees}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-outline-variant flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-semibold text-secondary">
                    {job.easyApply ? 'Easy apply available' : 'Direct apply'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onInspectJob(job)}
                    className="btn-aurora-glass rounded-full px-4 py-2 text-[13px] font-semibold whitespace-nowrap shrink-0"
                  >
                    Inspect role →
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* === 5. STUDENT PROJECTS === */}
      <section id="home-projects" className="py-[56px] sm:py-[72px] scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-9">
          <div>
            <h2 className="font-display font-bold text-[clamp(30px,4.4vw,46px)] leading-[1.1] tracking-[-0.03em] text-on-surface text-balance">
              Student projects
            </h2>
            <p className="mt-2.5 text-[16px] text-on-surface-variant">
              Real projects built and shared by students.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="text-[15px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
          >
            See all projects →
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {featuredProjects.map((proj, idx) => {
            const visibleStack = proj.stack.slice(0, 4);
            const remainingStack = Math.max(0, proj.stack.length - visibleStack.length);

            return (
              <motion.article
                key={proj.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{
                  duration: 0.65,
                  delay: idx * 0.08,
                  ease: [0.2, 0.8, 0.2, 1],
                }}
                onPointerMove={handleSpotlightMove}
                className="spotlight-card glass-card rounded-[24px] p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="text-[12.5px] font-semibold text-on-surface-variant">
                    <span>{proj.buildTime}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="text-primary">{proj.domain}</span>
                  </div>

                  <h3 className="mt-2 font-display text-[20px] font-bold leading-snug text-on-surface">
                    {proj.title}
                  </h3>

                  <p className="mt-2 text-[14px] leading-relaxed text-on-surface-variant line-clamp-3">
                    {proj.summary}
                  </p>

                  <p className="mt-3.5 text-[12.5px] font-mono text-on-surface-variant">
                    {visibleStack.join(' · ')}
                    {remainingStack > 0 ? ` · +${remainingStack}` : ''}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-outline-variant flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="grid h-[34px] w-[34px] place-items-center rounded-full text-[12px] font-bold text-primary shrink-0"
                      style={{
                        background: 'linear-gradient(135deg, #e1defe, #d3f5ea)',
                      }}
                    >
                      {proj.authorInitials}
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[13.5px] font-semibold text-on-surface truncate">
                        {proj.author}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[12px] text-on-surface-variant tabular-nums">
                        <ThumbsUp className="h-3 w-3" />
                        <span>{proj.upvotes}</span>
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onExploreProject(proj)}
                    className="text-[13.5px] font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
                  >
                    Inspect →
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* === 6. FINAL GRADIENT CTA BANNER === */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.75, ease: [0.2, 0.8, 0.2, 1] }}
        className="mt-4 mb-[90px] rounded-[36px] final-cta-banner px-7 py-10 sm:p-16 text-white"
      >
        <h2 className="relative z-10 font-display font-bold text-[clamp(30px,4.4vw,48px)] leading-[1.1] tracking-[-0.03em] text-white max-w-[600px] text-balance">
          Not sure where to start?
        </h2>
        <p className="relative z-10 mt-3.5 mb-7 max-w-[540px] text-[16px] leading-relaxed text-white/90">
          Take the Career Discovery quiz. Answer a few questions and get a roadmap made
          for you.
        </p>
        <button
          type="button"
          onClick={onStartCareerDiscovery}
          className="relative z-10 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[15px] font-semibold text-primary shadow-sm transition-transform duration-300 hover:-translate-y-1 whitespace-nowrap"
        >
          <span>Take the quiz</span>
          <span aria-hidden="true">→</span>
        </button>
      </motion.div>
    </div>
  );
};
