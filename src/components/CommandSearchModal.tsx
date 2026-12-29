import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Calculator,
  Compass,
  FileText,
  FolderGit2,
  Info,
  Search,
  X,
} from 'lucide-react';
import type {
  JobListing,
  PageRoute,
  StudentProject,
  SurvivalCalcId,
  ToolTabId,
} from '../types';

interface CommandSearchModalProps {
  open: boolean;
  initialQuery?: string;
  onClose: () => void;
  projects: StudentProject[];
  jobs: JobListing[];
  onNavigate: (page: PageRoute, toolTab?: ToolTabId, calcId?: SurvivalCalcId) => void;
  onStartCareerDiscovery: () => void;
  onOpenProject: (project: StudentProject) => void;
  onOpenJob: (job: JobListing) => void;
}

interface SearchEntry {
  id: string;
  category: 'Tool' | 'Calculator' | 'Project' | 'Job' | 'Page';
  title: string;
  subtitle: string;
  keywords: string;
  action: () => void;
}

export const CommandSearchModal: React.FC<CommandSearchModalProps> = ({
  open,
  initialQuery = '',
  onClose,
  projects,
  jobs,
  onNavigate,
  onStartCareerDiscovery,
  onOpenProject,
  onOpenJob,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery(initialQuery);
      const t = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(t);
    }
  }, [open, initialQuery]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const entries = useMemo<SearchEntry[]>(() => {
    const tools: SearchEntry[] = [
      {
        id: 't-twin',
        category: 'Tool',
        title: 'AI Career Twin',
        subtitle: 'Live readiness analysis, blind spots & 1-on-1 AI career mentor',
        keywords: 'ai career twin mentor diagnosis profile readiness',
        action: () => {
          onNavigate('tools', 'career-twin');
          onClose();
        },
      },
      {
        id: 't-roadmap',
        category: 'Tool',
        title: 'Career Roadmap Generator',
        subtitle: 'AI week-by-week learning schedule, resources & deliverable tracker',
        keywords: 'career roadmap plan schedule milestones learning',
        action: () => {
          onNavigate('tools', 'roadmap');
          onClose();
        },
      },
      {
        id: 't-skills',
        category: 'Tool',
        title: 'Skill Gap Analyzer',
        subtitle: 'Benchmark role checklists & AI job description skill gap audit',
        keywords: 'skill gap analyzer benchmark role dsa frameworks jd',
        action: () => {
          onNavigate('tools', 'skills');
          onClose();
        },
      },
      {
        id: 't-tracker',
        category: 'Tool',
        title: 'Placement Tracker',
        subtitle: 'Track internships & jobs across Applied, OA, Technical & Offer stages',
        keywords: 'placement tracker kanban applications pipeline oa offer',
        action: () => {
          onNavigate('tools', 'tracker');
          onClose();
        },
      },
      {
        id: 't-quiz',
        category: 'Tool',
        title: 'Career Discovery Quiz',
        subtitle: '5-question guided track & 6-week roadmap builder',
        keywords: 'quiz roadmap career track recommendations',
        action: () => {
          onStartCareerDiscovery();
          onClose();
        },
      },
      {
        id: 't-ats',
        category: 'Tool',
        title: 'ATS Resume Analyzer',
        subtitle: 'Instant keyword match, bullet audit & structure score',
        keywords: 'ats resume analyzer score pdf keywords',
        action: () => {
          onNavigate('tools', 'ats');
          onClose();
        },
      },
      {
        id: 't-ctc',
        category: 'Tool',
        title: 'Offer & CTC Comparator',
        subtitle: 'Compare base, tax, bonuses & city rent side-by-side',
        keywords: 'offer ctc salary comparator packages',
        action: () => {
          onNavigate('tools', 'ctc');
          onClose();
        },
      },
      {
        id: 'c-cgpa',
        category: 'Calculator',
        title: 'CGPA / SGPA Forecaster',
        subtitle: 'Calculate required SGPA to hit tier-1 placement cutoffs',
        keywords: 'cgpa sgpa calculator grades cutoff',
        action: () => {
          onNavigate('tools', 'survival-kit', 'cgpa');
          onClose();
        },
      },
      {
        id: 'c-att',
        category: 'Calculator',
        title: '75% Attendance Buffer',
        subtitle: 'Exact lectures you can miss or must attend',
        keywords: 'attendance 75 percent bunk buffer lectures',
        action: () => {
          onNavigate('tools', 'survival-kit', 'attendance');
          onClose();
        },
      },
      {
        id: 'c-elig',
        category: 'Calculator',
        title: 'Placement Eligibility Checker',
        subtitle: 'Match your CGPA and backlogs against active drives',
        keywords: 'eligibility placement drives backlog',
        action: () => {
          onNavigate('tools', 'survival-kit', 'eligibility');
          onClose();
        },
      },
      {
        id: 'c-sal',
        category: 'Calculator',
        title: 'In-Hand Salary Estimator',
        subtitle: 'Monthly take-home estimator under PF & New Tax Regime',
        keywords: 'salary in hand take home tax lpa',
        action: () => {
          onNavigate('tools', 'survival-kit', 'salary');
          onClose();
        },
      },
      {
        id: 'p-templates',
        category: 'Page',
        title: 'ATS Resume Templates & Mock Interview Studio',
        subtitle: 'Single-column LaTeX/Markdown templates & interview drills',
        keywords: 'templates latex markdown mock interview star',
        action: () => {
          onNavigate('templates');
          onClose();
        },
      },
      {
        id: 'p-about',
        category: 'Page',
        title: 'About Career Nest & Verification Standards',
        subtitle: 'Mission, placement cell partnerships & FAQs',
        keywords: 'about faq placement cell contact verification',
        action: () => {
          onNavigate('about');
          onClose();
        },
      },
    ];

    const projectEntries: SearchEntry[] = projects.map((p) => ({
      id: `proj-${p.id}`,
      category: 'Project',
      title: p.title,
      subtitle: `${p.domain} · ${p.stack.join(', ')}`,
      keywords: `${p.title} ${p.domain} ${p.stack.join(' ')} ${p.author} ${p.campus}`,
      action: () => {
        onOpenProject(p);
        onClose();
      },
    }));

    const jobEntries: SearchEntry[] = jobs.map((j) => ({
      id: `job-${j.id}`,
      category: 'Job',
      title: `${j.role} — ${j.company}`,
      subtitle: `${j.jobType} · ${j.workMode} · ${j.compensation}`,
      keywords: `${j.role} ${j.company} ${j.workMode} ${j.jobType} ${j.skills.join(' ')} ${j.location}`,
      action: () => {
        onOpenJob(j);
        onClose();
      },
    }));

    return [...tools, ...jobEntries, ...projectEntries];
  }, [projects, jobs, onNavigate, onStartCareerDiscovery, onOpenProject, onOpenJob, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 10);
    return entries
      .filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.subtitle.toLowerCase().includes(q) ||
          e.keywords.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [entries, query]);

  if (!open) return null;

  const iconForCategory = (cat: SearchEntry['category']) => {
    switch (cat) {
      case 'Tool':
        return <Compass className="h-4 w-4 text-primary" />;
      case 'Calculator':
        return <Calculator className="h-4 w-4 text-secondary" />;
      case 'Project':
        return <FolderGit2 className="h-4 w-4 text-primary" />;
      case 'Job':
        return <Briefcase className="h-4 w-4 text-secondary" />;
      default:
        return <FileText className="h-4 w-4 text-tertiary" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-on-surface/35 backdrop-blur-xs pt-16 px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search Career Nest"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-outline-variant bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-outline-variant px-4 py-3.5">
          <Search className="h-5 w-5 text-primary shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools, React projects, AI/ML internships, CGPA calculator..."
            className="w-full bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-md p-1 text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-outline-variant/50">
          {filtered.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <Info className="h-6 w-6 text-outline mx-auto mb-2" />
              <p className="text-sm font-medium text-on-surface">No matching tools, projects, or jobs found</p>
              <p className="text-xs text-on-surface-variant mt-1">
                Try searching &quot;React&quot;, &quot;CGPA&quot;, &quot;Remote&quot;, or &quot;ATS&quot;.
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className="w-full flex items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-wash-lavender/50 focus-visible:bg-wash-lavender/50 focus-visible:outline-none"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-surface-container-low border border-outline-variant/70">
                    {iconForCategory(item.category)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-on-surface truncate">
                        {item.title}
                      </span>
                      <span className="font-mono text-[11px] text-on-surface-variant shrink-0">
                        · {item.category}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-variant truncate">{item.subtitle}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-outline shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
