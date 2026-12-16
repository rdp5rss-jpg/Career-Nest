import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  GraduationCap,
  MapPin,
  Search,
} from 'lucide-react';
import type { ApplicationRecord, JobListing } from '../types';

interface JobsPageProps {
  jobs: JobListing[];
  savedJobIds: string[];
  appliedJobIds: string[];
  applications?: ApplicationRecord[];
  userCgpa: number;
  onChangeUserCgpa: (cgpa: number) => void;
  onToggleSaveJob: (id: string) => void;
  onApplyJob: (id: string) => void;
  onWithdrawApplication?: (applicationId: string) => void;
  onInspectJob: (job: JobListing) => void;
}

export const JobsPage: React.FC<JobsPageProps> = ({
  jobs,
  savedJobIds,
  appliedJobIds,
  applications = [],
  userCgpa,
  onChangeUserCgpa,
  onToggleSaveJob,
  onApplyJob,
  onWithdrawApplication,
  onInspectJob,
}) => {
  const [search, setSearch] = useState('');
  const [workMode, setWorkMode] = useState<'All' | 'Remote' | 'Hybrid' | 'On-site'>('All');
  const [jobType, setJobType] = useState<'All' | 'Internship' | 'Full-time' | 'Contract'>('All');
  const [batchFilter, setBatchFilter] = useState<'All' | 2023 | 2024 | 2025 | 2026 | 2027>('All');
  const [eligibleOnly, setEligibleOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'all' | 'saved' | 'applied'>('all');
  const [selectedJobId, setSelectedJobId] = useState<string>(jobs[0]?.id || '');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((job) => {
      if (workMode !== 'All' && job.workMode !== workMode) return false;
      if (jobType !== 'All' && job.jobType !== jobType) return false;
      if (batchFilter !== 'All' && !job.batches.includes(batchFilter)) return false;
      if (eligibleOnly && userCgpa < job.minCgpa) return false;
      if (viewMode === 'saved' && !savedJobIds.includes(job.id)) return false;
      if (viewMode === 'applied' && !appliedJobIds.includes(job.id)) return false;
      if (q) {
        const hay = `${job.role} ${job.company} ${job.location} ${job.skills.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    jobs,
    search,
    workMode,
    jobType,
    batchFilter,
    eligibleOnly,
    userCgpa,
    viewMode,
    savedJobIds,
    appliedJobIds,
  ]);

  useEffect(() => {
    if (filtered.length > 0 && !filtered.some((j) => j.id === selectedJobId)) {
      setSelectedJobId(filtered[0].id);
    }
  }, [filtered, selectedJobId]);

  const activeJob =
    filtered.find((j) => j.id === selectedJobId) || filtered[0] || null;
  const activeJobExpired = Boolean(
    activeJob &&
      (activeJob.status === 'expired' || activeJob.deadline.toLowerCase().includes('expired'))
  );
  const activeApplication = activeJob
    ? applications.find((a) => a.jobId === activeJob.id)
    : undefined;

  const getLogoTone = (tone: JobListing['accentTone']) => {
    switch (tone) {
      case 'mint':
        return 'bg-wash-mint text-secondary';
      case 'sky':
        return 'bg-wash-sky text-primary';
      case 'rose':
        return 'bg-wash-rose text-tertiary';
      default:
        return 'bg-wash-lavender text-primary';
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-on-surface">
            Jobs and internships
          </h1>
          <p className="text-sm sm:text-base text-on-surface-variant mt-1.5 max-w-2xl">
            Internships and fresher jobs with clear eligibility. Filter by batch, work mode and role.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {(
            [
              { id: 'all', label: `All (${jobs.length})` },
              { id: 'saved', label: `Saved (${savedJobIds.length})` },
              { id: 'applied', label: `Applied (${appliedJobIds.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewMode(tab.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === tab.id
                  ? 'bg-on-surface text-surface'
                  : 'bg-surface border border-outline-variant text-on-surface-variant hover:bg-wash-lavender'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Compact Filter Ribbon */}
      <div className="glass-card rounded-2xl p-4 mb-6 space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2.5 flex-1 rounded-xl bg-white/80 border border-outline-variant px-3.5 py-2">
            <Search className="h-4 w-4 text-primary shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by role title, company, technology (React, Python, AWS)..."
              className="w-full bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['All', 'Remote', 'Hybrid', 'On-site'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setWorkMode(m)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  workMode === m
                    ? 'bg-primary text-on-primary'
                    : 'bg-white/85 border border-outline-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {m === 'On-site' ? 'Onsite' : m}
              </button>
            ))}

            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value as typeof jobType)}
              aria-label="Opportunity Type"
              className="rounded-lg border border-outline-variant bg-white/85 px-2.5 py-1.5 text-xs font-semibold text-on-surface"
            >
              <option value="All">All Types</option>
              <option value="Internship">Internship</option>
              <option value="Full-time">Full-time</option>
              <option value="Contract">Contract</option>
            </select>

            <select
              value={batchFilter}
              onChange={(e) =>
                setBatchFilter(
                  e.target.value === 'All'
                    ? 'All'
                    : (Number(e.target.value) as 2023 | 2024 | 2025 | 2026 | 2027)
                )
              }
              aria-label="Filter by batch"
              className="rounded-lg border border-outline-variant bg-white/85 px-2.5 py-1.5 text-xs font-semibold text-on-surface"
            >
              <option value="All">All Batches</option>
              <option value="2023">2023</option>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
              <option value="2027">2027</option>
            </select>

          <label className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface px-2.5 py-1.5 text-xs">
            <span className="font-semibold text-on-surface-variant">CGPA</span>
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              value={userCgpa}
              onChange={(e) =>
                onChangeUserCgpa(Math.min(10, Math.max(0, Number(e.target.value) || 0)))
              }
              className="w-12 bg-transparent font-mono font-semibold text-on-surface focus:outline-none"
            />
          </label>

            <button
              type="button"
              onClick={() => setEligibleOnly((e) => !e)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                eligibleOnly
                  ? 'border-secondary bg-wash-mint text-secondary'
                  : 'border-outline-variant bg-white/85 text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {eligibleOnly ? 'Eligible Only' : 'All Cutoffs'}
            </button>
          </div>
        </div>

        {/* Popular shortcuts & result count */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-outline-variant/60">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-on-surface-variant mr-1">Popular:</span>
            {[
              {
                label: 'Remote',
                onPick: () => setWorkMode(workMode === 'Remote' ? 'All' : 'Remote'),
                active: workMode === 'Remote',
              },
              {
                label: 'Frontend',
                onPick: () => setSearch(search === 'Frontend' ? '' : 'Frontend'),
                active: search.toLowerCase() === 'frontend',
              },
              {
                label: 'Internship',
                onPick: () => setJobType(jobType === 'Internship' ? 'All' : 'Internship'),
                active: jobType === 'Internship',
              },
              {
                label: 'AI / Machine Learning',
                onPick: () => setSearch(search === 'AI' ? '' : 'AI'),
                active: search.toLowerCase() === 'ai',
              },
              {
                label: 'Entry Level',
                onPick: () => setSearch(search === 'Associate' ? '' : 'Associate'),
                active: search.toLowerCase() === 'associate',
              },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.onPick}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  chip.active
                    ? 'bg-primary text-on-primary'
                    : 'bg-white/75 border border-outline-variant text-on-surface-variant hover:text-primary'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
          <span className="text-xs font-medium text-on-surface-variant tabular-nums">
            Showing {filtered.length} {filtered.length === 1 ? 'job' : 'jobs'}
          </span>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-outline-variant bg-surface-subtle p-12 text-center">
          <p className="font-headline text-lg font-semibold text-on-surface">
            No matching openings right now
          </p>
          <p className="text-sm text-on-surface-variant mt-1">
            Clear your search or relax batch/CGPA filters to view more verified roles.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setWorkMode('All');
              setJobType('All');
              setBatchFilter('All');
              setEligibleOnly(false);
              setViewMode('all');
            }}
            className="mt-4 rounded-full border border-outline-variant bg-surface px-4 py-2 text-xs font-semibold text-primary hover:bg-wash-lavender"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        /* Split Master-Detail Workspace */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (5 cols): Scrollable Structured Role List */}
          <div className="lg:col-span-5 space-y-2.5">
            {filtered.map((job) => {
              const isSelected = activeJob?.id === job.id;
              const saved = savedJobIds.includes(job.id);
              const applied = appliedJobIds.includes(job.id);
              const eligible = userCgpa >= job.minCgpa;
              const isExpired =
                job.status === 'expired' || job.deadline.toLowerCase().includes('expired');

              return (
                <div
                  key={job.id}
                  onClick={() => {
                    setSelectedJobId(job.id);
                    if (window.innerWidth < 1024) {
                      onInspectJob(job);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedJobId(job.id);
                    }
                  }}
                  className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                    isSelected
                      ? 'border-primary bg-wash-lavender/55 shadow-sm'
                      : 'border-outline-variant bg-surface hover:border-primary/35 hover:bg-surface-subtle'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-headline text-xs font-bold ${getLogoTone(
                          job.accentTone
                        )}`}
                      >
                        {job.companyInitials}
                      </span>
                      <div className="min-w-0">
                        <span className="block text-xs font-medium text-on-surface-variant truncate">
                          {job.company}
                        </span>
                        <h2 className="font-headline text-base font-bold text-on-surface truncate">
                          {job.role}
                        </h2>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSaveJob(job.id);
                      }}
                      aria-label={`Save ${job.role}`}
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        saved
                          ? 'border-primary bg-primary-container/60 text-primary'
                          : 'border-outline-variant text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" fill={saved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-on-surface-variant">
                      <span className="font-semibold text-primary">{job.jobType}</span>
                      <span>·</span>
                      <span>{job.workMode === 'On-site' ? 'Onsite' : job.workMode}</span>
                      <span>·</span>
                      <span>{job.location}</span>
                    </div>
                    <span className="font-mono font-bold text-success tabular-nums">
                      {job.compensation}
                    </span>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-outline-variant/60 flex items-center justify-between text-[11px]">
                    <span className="font-mono text-on-surface-variant truncate">
                      {job.skills.slice(0, 3).join(' · ')}
                    </span>
                    {applied ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-secondary shrink-0">
                        <CheckCircle2 className="h-3 w-3" />
                        Applied
                      </span>
                    ) : isExpired ? (
                      <span className="rounded-full bg-error-container px-2 py-0.5 font-mono text-[10px] font-semibold text-on-error-container shrink-0">
                        Expired
                      </span>
                    ) : (
                      <span
                        className={`font-mono font-semibold shrink-0 ${
                          eligible ? 'text-secondary' : 'text-outline'
                        }`}
                      >
                        {job.minCgpa.toFixed(1)}+ CGPA
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column (7 cols): Sticky Live Role Inspector */}
          {activeJob && (
            <aside className="hidden lg:block lg:col-span-7 lg:sticky lg:top-24 glass-panel rounded-2xl border border-outline-variant p-7 space-y-6">
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-outline-variant">
                <div className="flex items-center gap-4">
                  <span
                    className={`inline-flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl font-headline text-base font-bold ${getLogoTone(
                      activeJob.accentTone
                    )}`}
                  >
                    {activeJob.companyInitials}
                  </span>
                  <div>
                    <span className="text-xs font-semibold text-on-surface-variant">
                      {activeJob.company} · {activeJob.deadline}
                    </span>
                    <h2 className="font-headline text-2xl font-bold text-on-surface">
                      {activeJob.role}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      <span className="font-semibold text-primary">{activeJob.jobType}</span>
                      <span className="text-outline">·</span>
                      <span className="text-on-surface">
                        {activeJob.workMode === 'On-site' ? 'Onsite' : activeJob.workMode}
                      </span>
                      <span className="text-outline">·</span>
                      <span className="inline-flex items-center gap-1 text-on-surface-variant">
                        <MapPin className="h-3.5 w-3.5" />
                        {activeJob.location}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="block font-mono text-xl font-bold text-success tabular-nums">
                    {activeJob.compensation}
                  </span>
                  <span className="text-xs text-on-surface-variant">Verified band</span>
                </div>
              </div>

              {/* Eligibility Check Banner */}
              <div
                className={`rounded-xl border p-4 flex items-center justify-between gap-4 ${
                  userCgpa >= activeJob.minCgpa
                    ? 'border-secondary/30 bg-wash-mint/60'
                    : 'border-tertiary/30 bg-wash-rose/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <GraduationCap
                    className={`h-5 w-5 ${
                      userCgpa >= activeJob.minCgpa ? 'text-secondary' : 'text-tertiary'
                    }`}
                  />
                  <div>
                    <span className="block text-xs font-semibold text-on-surface">
                      Batches {activeJob.batches.join(', ')} · {activeJob.degrees}
                    </span>
                    <span className="block text-xs text-on-surface-variant">
                      Minimum {activeJob.minCgpa.toFixed(1)} CGPA · Max {activeJob.maxBacklogs} active backlogs
                    </span>
                  </div>
                </div>
                <span
                  className={`font-mono text-xs font-bold shrink-0 ${
                    userCgpa >= activeJob.minCgpa ? 'text-secondary' : 'text-tertiary'
                  }`}
                >
                  {userCgpa >= activeJob.minCgpa
                    ? `Eligible (${userCgpa.toFixed(2)})`
                    : `Needs ${activeJob.minCgpa.toFixed(1)}`}
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="font-headline text-base font-semibold text-on-surface">
                  About the Role
                </h3>
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  {activeJob.overview}
                </p>
                <p className="pt-1 font-mono text-xs text-primary">
                  Core Stack: {activeJob.skills.join(' · ')}
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-headline text-base font-semibold text-on-surface">
                  Key Responsibilities
                </h3>
                <ul className="space-y-2 text-sm text-on-surface">
                  {activeJob.responsibilities.map((res, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span>{res}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-headline text-base font-semibold text-on-surface">
                  Interview Stages
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {activeJob.interviewRounds.map((round, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-surface-subtle border border-outline-variant/70 px-4 py-2.5 text-xs font-medium text-on-surface"
                    >
                      {round}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-outline-variant flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onToggleSaveJob(activeJob.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold transition-colors ${
                    savedJobIds.includes(activeJob.id)
                      ? 'border-primary bg-primary-container/60 text-primary'
                      : 'border-outline-variant bg-surface text-on-surface hover:bg-wash-lavender'
                  }`}
                >
                  <Bookmark
                    className="h-3.5 w-3.5"
                    fill={savedJobIds.includes(activeJob.id) ? 'currentColor' : 'none'}
                  />
                  <span>
                    {savedJobIds.includes(activeJob.id) ? 'Saved Role' : 'Save Role'}
                  </span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  {activeApplication && onWithdrawApplication && (
                    <button
                      type="button"
                      onClick={() => onWithdrawApplication(activeApplication.id)}
                      className="rounded-full border border-outline-variant bg-surface px-4 py-2.5 text-xs font-semibold text-tertiary hover:bg-wash-rose"
                    >
                      Withdraw ({activeApplication.status})
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={appliedJobIds.includes(activeJob.id) || activeJobExpired}
                    onClick={() => onApplyJob(activeJob.id)}
                    className={`inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold transition-all ${
                      appliedJobIds.includes(activeJob.id)
                        ? 'bg-wash-mint text-secondary border border-secondary/30 cursor-default'
                        : activeJobExpired
                        ? 'bg-surface-container text-outline border border-outline-variant cursor-not-allowed'
                        : 'btn-shimmer bg-on-surface text-surface hover:bg-primary'
                    }`}
                  >
                    {appliedJobIds.includes(activeJob.id) ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Application Submitted</span>
                      </>
                    ) : activeJobExpired ? (
                      <span>Applications Closed (Expired)</span>
                    ) : (
                      <>
                        <span>1-Click Easy Apply</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
};
