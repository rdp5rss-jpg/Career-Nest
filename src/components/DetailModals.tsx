import React, { useEffect } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  GraduationCap,
  MapPin,
  ThumbsUp,
  X,
} from 'lucide-react';
import type { JobListing, StudentProject } from '../types';
import { ProjectArtwork } from './ProjectArtwork';

interface ProjectDetailModalProps {
  project: StudentProject | null;
  onClose: () => void;
  saved: boolean;
  upvoted: boolean;
  onToggleSave: (id: string) => void;
  onToggleUpvote: (id: string) => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onClose,
  saved,
  upvoted,
  onToggleSave,
  onToggleUpvote,
}) => {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-outline-variant bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-outline-variant bg-surface/95 backdrop-blur-md px-6 py-4">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wide text-secondary">
              {project.domain} · {project.difficulty}
            </span>
            <h2 className="font-headline text-xl font-bold text-on-surface">{project.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project detail"
            className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <ProjectArtwork
            variant={project.artworkVariant}
            title={project.title}
            domain={project.domain}
            stack={project.stack}
            difficulty={project.difficulty}
            buildTime={project.buildTime}
          />

          <div className="grid grid-cols-3 gap-3">
            {project.metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-xl bg-surface-subtle border border-outline-variant p-3.5"
              >
                <span className="block text-xs text-on-surface-variant">{m.label}</span>
                <span className="mt-0.5 block font-mono text-lg font-bold text-on-surface tabular-nums">
                  {m.value}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <h3 className="font-headline text-base font-semibold text-on-surface">
              Overview &amp; Problem Statement
            </h3>
            <p className="text-sm leading-relaxed text-on-surface-variant">{project.summary}</p>
            <p className="text-sm leading-relaxed text-on-surface-variant">
              {project.problemStatement}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-headline text-base font-semibold text-on-surface">
              Architecture Highlights
            </h3>
            <ul className="space-y-2 text-sm text-on-surface">
              {project.architectureHighlights.map((hl, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary shrink-0 mt-0.5" />
                  <span>{hl}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="font-headline text-base font-semibold text-on-surface">
              Build Blueprint ({project.buildTime})
            </h3>
            <div className="space-y-2">
              {project.milestones.map((step, i) => (
                <div
                  key={i}
                  className="rounded-lg bg-surface-subtle border border-outline-variant/70 px-3.5 py-2.5 text-xs text-on-surface"
                >
                  {step}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-outline-variant flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-wash-lavender font-semibold text-xs text-on-primary-container">
                {project.authorInitials}
              </span>
              <div>
                <span className="block text-sm font-semibold text-on-surface">
                  {project.author}
                </span>
                <span className="block text-xs text-on-surface-variant">{project.campus}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface px-3.5 py-2 text-xs font-semibold text-on-surface hover:bg-surface-subtle"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              {project.liveDemoUrl && (
                <a
                  href={project.liveDemoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface px-3.5 py-2 text-xs font-semibold text-primary hover:bg-wash-lavender"
                >
                  <span>Live Demo</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={() => onToggleUpvote(project.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  upvoted
                    ? 'border-secondary bg-wash-mint text-secondary'
                    : 'border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle'
                }`}
              >
                <ThumbsUp className="h-3.5 w-3.5" />
                <span className="tabular-nums">{project.upvotes + (upvoted ? 1 : 0)}</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(project.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  saved
                    ? 'border-primary bg-primary-container/60 text-primary'
                    : 'border-outline-variant bg-surface text-on-surface hover:bg-wash-lavender'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" fill={saved ? 'currentColor' : 'none'} />
                <span>{saved ? 'Saved' : 'Save Blueprint'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface JobDetailModalProps {
  job: JobListing | null;
  onClose: () => void;
  saved: boolean;
  applied: boolean;
  userCgpa: number;
  onToggleSave: (id: string) => void;
  onApply: (id: string) => void;
}

export const JobDetailModal: React.FC<JobDetailModalProps> = ({
  job,
  onClose,
  saved,
  applied,
  userCgpa,
  onToggleSave,
  onApply,
}) => {
  useEffect(() => {
    if (!job) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [job, onClose]);

  if (!job) return null;

  const clearsCgpa = userCgpa >= job.minCgpa;
  const isExpired =
    job.status === 'expired' || job.deadline.toLowerCase().includes('expired');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${job.role} at ${job.company}`}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-outline-variant bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-outline-variant bg-surface/95 backdrop-blur-md px-6 py-4">
          <div>
            <span className="text-xs font-semibold text-on-surface-variant">{job.company}</span>
            <h2 className="font-headline text-xl font-bold text-on-surface">{job.role}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close role inspector"
            className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium">
            <span className="font-semibold text-primary">{job.jobType}</span>
            <span className="text-outline">·</span>
            <span className="text-on-surface">{job.workMode}</span>
            <span className="text-outline">·</span>
            <span className="font-mono font-semibold text-success tabular-nums">
              {job.compensation}
            </span>
            <span className="text-outline">·</span>
            <span className="inline-flex items-center gap-1 text-on-surface-variant">
              <MapPin className="h-3.5 w-3.5" />
              {job.location}
            </span>
          </div>

          <div
            className={`rounded-xl border p-4 flex items-center justify-between gap-4 ${
              clearsCgpa
                ? 'border-secondary/30 bg-wash-mint/60'
                : 'border-tertiary/30 bg-wash-rose/60'
            }`}
          >
            <div className="flex items-center gap-3">
              <GraduationCap
                className={`h-5 w-5 ${clearsCgpa ? 'text-secondary' : 'text-tertiary'}`}
              />
              <div>
                <span className="block text-xs font-semibold text-on-surface">
                  Eligibility: Batches {job.batches.join(', ')} · {job.qualifications || job.degrees}
                </span>
                <span className="block text-xs text-on-surface-variant">
                  {job.candidateType ? `${job.candidateType} · ` : ''}Cutoff {job.minCgpa.toFixed(1)} CGPA · {job.deadline}
                </span>
              </div>
            </div>
            <span
              className={`font-mono text-xs font-semibold shrink-0 ${
                clearsCgpa ? 'text-secondary' : 'text-tertiary'
              }`}
            >
              {clearsCgpa ? `Match (${userCgpa.toFixed(2)})` : `Needs ${job.minCgpa.toFixed(1)}`}
            </span>
          </div>

          <div className="space-y-2">
            <h3 className="font-headline text-base font-semibold text-on-surface">Role Overview</h3>
            <p className="text-sm leading-relaxed text-on-surface-variant">{job.overview}</p>
          </div>

          <div className="space-y-2">
            <h3 className="font-headline text-base font-semibold text-on-surface">
              What You Will Build
            </h3>
            <ul className="space-y-2 text-sm text-on-surface">
              {job.responsibilities.map((res, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>{res}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="font-headline text-base font-semibold text-on-surface">
              Interview Process
            </h3>
            <div className="space-y-2">
              {job.interviewRounds.map((round, i) => (
                <div
                  key={i}
                  className="rounded-lg bg-surface-subtle border border-outline-variant/70 px-3.5 py-2.5 text-xs text-on-surface"
                >
                  {round}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-outline-variant flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onToggleSave(job.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                saved
                  ? 'border-primary bg-primary-container/60 text-primary'
                  : 'border-outline-variant bg-surface text-on-surface hover:bg-wash-lavender'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" fill={saved ? 'currentColor' : 'none'} />
              <span>{saved ? 'Saved Role' : 'Save for Later'}</span>
            </button>

            <button
              type="button"
              disabled={applied || isExpired}
              onClick={() => onApply(job.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-6 py-2.5 text-xs font-semibold transition-all ${
                applied
                  ? 'bg-wash-mint text-secondary border border-secondary/30 cursor-default'
                  : isExpired
                  ? 'bg-surface-container text-outline border border-outline-variant cursor-not-allowed'
                  : 'btn-shimmer bg-primary text-on-primary shadow-sm hover:-translate-y-0.5'
              }`}
            >
              {applied ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Application Submitted</span>
                </>
              ) : isExpired ? (
                <span>Applications Closed (Expired)</span>
              ) : (
                <>
                  <span>{job.easyApply ? 'Easy Apply' : 'Apply Now'}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface LoginModalProps {
  open: boolean;
  studentName: string | null;
  onClose: () => void;
  onLogin: (name: string) => void;
  onLogout: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  open,
  studentName,
  onClose,
  onLogin,
  onLogout,
}) => {
  const [nameInput, setNameInput] = React.useState(studentName || '');
  const [emailInput, setEmailInput] = React.useState('');
  const [batchInput, setBatchInput] = React.useState('2026');
  const [error, setError] = React.useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim() || !emailInput.includes('@')) {
      setError('Enter your name and a valid student email address.');
      return;
    }
    setError('');
    onLogin(nameInput.trim());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Career Nest student sign in"
    >
      <div
        className="w-full max-w-md rounded-3xl glass-card p-6 sm:p-7 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-primary">Career Nest Student Access</span>
            <h2 className="font-display text-2xl font-bold text-on-surface">
              {studentName ? `Signed in as ${studentName}` : 'Log in to Career Nest'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close login dialog"
            className="rounded-full p-2 text-on-surface-variant hover:bg-white/80 hover:text-on-surface"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {studentName ? (
          <div className="space-y-4">
            <p className="text-sm text-on-surface-variant">
              Your saved jobs, applications, skill checklist, and submitted student projects are synced in your browser workspace.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="btn-aurora-glass rounded-full px-5 py-2.5 text-sm font-semibold"
              >
                Sign out
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-aurora-primary rounded-full px-5 py-2.5 text-sm font-semibold"
              >
                Continue
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Full name
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g. Nikhila Kasani"
                className="w-full rounded-xl border border-outline-variant bg-white/85 px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                College or personal email
              </label>
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="you@college.edu"
                className="w-full rounded-xl border border-outline-variant bg-white/85 px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Graduation batch
              </label>
              <select
                value={batchInput}
                onChange={(e) => setBatchInput(e.target.value)}
                className="w-full rounded-xl border border-outline-variant bg-white/85 px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="2025">2025 Batch</option>
                <option value="2026">2026 Batch</option>
                <option value="2027">2027 Batch</option>
                <option value="2028">2028 Batch</option>
              </select>
            </div>

            {error && <p className="text-xs font-semibold text-error">{error}</p>}

            <button
              type="submit"
              className="btn-aurora-primary w-full rounded-full py-3 text-sm font-semibold"
            >
              Continue to Career Nest →
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

