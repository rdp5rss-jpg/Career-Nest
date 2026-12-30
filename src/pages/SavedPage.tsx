import React, { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Briefcase, FolderKanban, Search } from 'lucide-react';
import type { JobListing, PageRoute, StudentProject } from '../types';

interface SavedPageProps {
  jobs: JobListing[];
  projects: StudentProject[];
  savedJobIds: string[];
  savedProjectIds: string[];
  onToggleSaveJob: (id: string) => void;
  onToggleSaveProject: (id: string) => void;
  onInspectJob: (job: JobListing) => void;
  onExploreProject: (project: StudentProject) => void;
  onNavigate: (page: PageRoute) => void;
}

export const SavedPage: React.FC<SavedPageProps> = ({
  jobs,
  projects,
  savedJobIds,
  savedProjectIds,
  onToggleSaveJob,
  onToggleSaveProject,
  onInspectJob,
  onExploreProject,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<'projects' | 'jobs'>('projects');
  const savedProjects = useMemo(
    () => projects.filter((project) => savedProjectIds.includes(project.id)),
    [projects, savedProjectIds]
  );
  const savedJobs = useMemo(
    () => jobs.filter((job) => savedJobIds.includes(job.id)),
    [jobs, savedJobIds]
  );
  const showingProjects = activeTab === 'projects';

  return (
    <div className="mx-auto max-w-[1320px] space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-semibold text-blue-700">
            Personal workspace
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
            Saved Items &amp; Bookmarks
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Your curated collection of project ideas and career opportunities.
          </p>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-blue-100 bg-white p-3">
        <button
          type="button"
          aria-pressed={showingProjects}
          onClick={() => setActiveTab('projects')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold ${
            showingProjects ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <FolderKanban className="h-4 w-4" />
          Saved Projects <span className="rounded-full bg-white/20 px-2 py-0.5">{savedProjects.length}</span>
        </button>
        <button
          type="button"
          aria-pressed={!showingProjects}
          onClick={() => setActiveTab('jobs')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold ${
            !showingProjects ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Briefcase className="h-4 w-4" />
          Saved Jobs &amp; Internships{' '}
          <span className="rounded-full bg-white/20 px-2 py-0.5">{savedJobs.length}</span>
        </button>
      </div>

      {showingProjects ? (
        savedProjects.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {savedProjects.map((project) => (
              <article
                key={project.id}
                className="rounded-2xl border border-blue-100 bg-white p-5"
              >
                <button
                  type="button"
                  onClick={() => onExploreProject(project)}
                  className="w-full text-left"
                >
                  <FolderKanban className="h-5 w-5 text-blue-600" />
                  <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                    {project.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {project.tagline}
                  </p>
                  <p className="mt-3 text-[11px] text-slate-500">
                    {project.category} · {project.difficulty}
                  </p>
                </button>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-[11px] text-slate-500">{project.campus || 'Student project'}</span>
                  <button
                    type="button"
                    onClick={() => onToggleSaveProject(project.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    <Bookmark className="h-3.5 w-3.5 fill-current" />
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptySavedState
            icon={<FolderKanban className="h-6 w-6" />}
            title="No saved projects found"
            message="Browse project blueprints and click the bookmark icon to collect inspiration for your portfolio."
            action="Explore projects"
            onAction={() => onNavigate('projects')}
          />
        )
      ) : savedJobs.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {savedJobs.map((job) => (
            <article key={job.id} className="rounded-2xl border border-blue-100 bg-white p-5">
              <button
                type="button"
                onClick={() => onInspectJob(job)}
                className="w-full text-left"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-xs font-bold text-blue-700">
                  {job.companyInitials}
                </span>
                <h3 className="mt-3 font-display text-base font-bold text-slate-900">{job.role}</h3>
                <p className="mt-1 text-xs text-slate-600">{job.company}</p>
                <p className="mt-3 text-[11px] text-slate-500">
                  {job.location} · {job.workMode} · {job.jobType}
                </p>
              </button>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-[11px] text-slate-500">{job.compensation || 'Compensation not specified'}</span>
                <button
                  type="button"
                  onClick={() => onToggleSaveJob(job.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                >
                  <Bookmark className="h-3.5 w-3.5 fill-current" />
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptySavedState
          icon={<Briefcase className="h-6 w-6" />}
          title="No saved opportunities yet"
          message="Browse jobs and internships, then save the roles you want to come back to."
          action="Explore jobs"
          onAction={() => onNavigate('jobs')}
        />
      )}
    </div>
  );
};

interface EmptySavedStateProps {
  icon: React.ReactNode;
  title: string;
  message: string;
  action: string;
  onAction: () => void;
}

const EmptySavedState: React.FC<EmptySavedStateProps> = ({
  icon,
  title,
  message,
  action,
  onAction,
}) => (
  <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-blue-100 bg-white px-6 text-center">
    <span className="grid h-12 w-12 place-items-center rounded-full bg-slate-50 text-slate-400">
      {icon}
    </span>
    <h3 className="mt-3 text-sm font-bold text-slate-900">{title}</h3>
    <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">{message}</p>
    <button
      type="button"
      onClick={onAction}
      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
    >
      <Search className="h-3.5 w-3.5" />
      {action} <ArrowRight className="h-3.5 w-3.5" />
    </button>
  </div>
);
