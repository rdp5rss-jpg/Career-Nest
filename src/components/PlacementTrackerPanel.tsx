import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ClipboardCheck,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { JobListing } from '../types';

export type TrackerStage =
  | 'Wishlist'
  | 'Applied'
  | 'OA / Coding'
  | 'Technical'
  | 'HR Round'
  | 'Offer'
  | 'Rejected';

interface TrackedApplication {
  id: string;
  jobId?: string;
  company: string;
  role: string;
  workMode: string;
  compensation: string;
  stage: TrackerStage;
  appliedDate: string;
  notes: string;
  skills: string[];
}

interface PrepPlan {
  focusSummary: string;
  checklist: string[];
  likelyQuestions: string[];
}

interface PlacementTrackerPanelProps {
  jobs: JobListing[];
  savedJobIds: string[];
  appliedJobIds: string[];
}

const STAGES: TrackerStage[] = [
  'Wishlist',
  'Applied',
  'OA / Coding',
  'Technical',
  'HR Round',
  'Offer',
  'Rejected',
];

export const PlacementTrackerPanel: React.FC<PlacementTrackerPanelProps> = ({
  jobs,
  savedJobIds,
  appliedJobIds,
}) => {
  const [applications, setApplications] = useState<TrackedApplication[]>(() => {
    try {
      const raw = localStorage.getItem('careernest_placement_tracker');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [stageFilter, setStageFilter] = useState<'All' | TrackerStage>('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCompany, setNewCompany] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newCompensation, setNewCompensation] = useState('6-8 LPA');
  const [newWorkMode, setNewWorkMode] = useState('Hybrid');
  const [newStage, setNewStage] = useState<TrackerStage>('Applied');
  const [newNotes, setNewNotes] = useState('');

  const [prepPlans, setPrepPlans] = useState<Record<string, PrepPlan>>({});
  const [loadingPrepId, setLoadingPrepId] = useState<string | null>(null);
  const [prepError, setPrepError] = useState<string | null>(null);

  // Auto-sync saved and applied jobs from Jobs page into tracker
  useEffect(() => {
    setApplications((prev) => {
      const next = [...prev];
      let changed = false;

      appliedJobIds.forEach((jid) => {
        const idx = next.findIndex((a) => a.jobId === jid);
        const job = jobs.find((j) => j.id === jid);
        if (!job) return;
        if (idx === -1) {
          next.unshift({
            id: `job-${jid}`,
            jobId: jid,
            company: job.company,
            role: job.role,
            workMode: job.workMode === 'On-site' ? 'Onsite' : job.workMode,
            compensation: job.compensation || 'Undisclosed',
            stage: 'Applied',
            appliedDate: new Date().toISOString().slice(0, 10),
            notes: `Batches ${job.batches.join(', ')} · Min ${job.minCgpa.toFixed(1)} CGPA`,
            skills: job.skills,
          });
          changed = true;
        } else if (next[idx].stage === 'Wishlist') {
          next[idx] = { ...next[idx], stage: 'Applied' };
          changed = true;
        }
      });

      savedJobIds.forEach((jid) => {
        const exists = next.some((a) => a.jobId === jid);
        const job = jobs.find((j) => j.id === jid);
        if (!job || exists) return;
        next.push({
          id: `job-${jid}`,
          jobId: jid,
          company: job.company,
          role: job.role,
          workMode: job.workMode === 'On-site' ? 'Onsite' : job.workMode,
          compensation: job.compensation || 'Undisclosed',
          stage: 'Wishlist',
          appliedDate: new Date().toISOString().slice(0, 10),
          notes: `Saved role · ${job.deadline}`,
          skills: job.skills,
        });
        changed = true;
      });

      return changed ? next : prev;
    });
  }, [jobs, savedJobIds, appliedJobIds]);

  useEffect(() => {
    try {
      localStorage.setItem('careernest_placement_tracker', JSON.stringify(applications));
    } catch {
      // ignore
    }
  }, [applications]);

  const stats = useMemo(() => {
    const active = applications.filter((a) =>
      ['Applied', 'OA / Coding', 'Technical', 'HR Round'].includes(a.stage)
    ).length;
    const interviewing = applications.filter((a) =>
      ['OA / Coding', 'Technical', 'HR Round'].includes(a.stage)
    ).length;
    const offers = applications.filter((a) => a.stage === 'Offer').length;
    return { total: applications.length, active, interviewing, offers };
  }, [applications]);

  const filtered = useMemo(() => {
    if (stageFilter === 'All') return applications;
    return applications.filter((a) => a.stage === stageFilter);
  }, [applications, stageFilter]);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompany.trim() || !newRole.trim()) return;
    const entry: TrackedApplication = {
      id: `custom-${Date.now()}`,
      company: newCompany.trim(),
      role: newRole.trim(),
      workMode: newWorkMode,
      compensation: newCompensation.trim() || 'Competitive',
      stage: newStage,
      appliedDate: new Date().toISOString().slice(0, 10),
      notes: newNotes.trim(),
      skills: ['DSA', 'System Fundamentals', 'Problem Solving'],
    };
    setApplications((prev) => [entry, ...prev]);
    setNewCompany('');
    setNewRole('');
    setNewNotes('');
    setShowAddForm(false);
  };

  const updateStage = (id: string, stage: TrackerStage) => {
    setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, stage } : a)));
  };

  const updateNotes = (id: string, notes: string) => {
    setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, notes } : a)));
  };

  const deleteEntry = (id: string) => {
    setApplications((prev) => prev.filter((a) => a.id !== id));
  };

  const handleGeneratePrep = async (appItem: TrackedApplication) => {
    setLoadingPrepId(appItem.id);
    setPrepError(null);
    try {
      const res = await fetch('/api/ai/tracker/prep-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company: appItem.company,
          role: appItem.role,
          stage: appItem.stage,
          skills: appItem.skills,
          notes: appItem.notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate AI prep brief.');
      }
      setPrepPlans((prev) => ({ ...prev, [appItem.id]: data as PrepPlan }));
    } catch (err) {
      setPrepError(err instanceof Error ? err.message : 'Unable to generate AI prep plan.');
    } finally {
      setLoadingPrepId(null);
    }
  };

  return (
    <section className="space-y-6">
      <div className="glass-panel rounded-[26px] border border-outline-variant p-6 sm:p-8 space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
              <ClipboardCheck className="h-3.5 w-3.5" />
              Campus &amp; Off-Campus Pipeline
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-on-surface mt-1">
              Placement Tracker
            </h2>
            <p className="text-sm text-on-surface-variant mt-1 max-w-2xl">
              Automatically tracks roles you save or apply to on Career Nest, plus custom
              off-campus referrals. Update interview stages and get AI round-specific prep briefs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="btn-aurora-primary inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>{showAddForm ? 'Close Form' : 'Add Application'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-white/75 border border-outline-variant p-4">
            <span className="text-xs font-medium text-on-surface-variant">Total Tracked</span>
            <div className="mt-1 font-mono text-2xl font-bold text-on-surface tabular-nums">
              {stats.total}
            </div>
          </div>
          <div className="rounded-2xl bg-white/75 border border-outline-variant p-4">
            <span className="text-xs font-medium text-on-surface-variant">Active Pipeline</span>
            <div className="mt-1 font-mono text-2xl font-bold text-primary tabular-nums">
              {stats.active}
            </div>
          </div>
          <div className="rounded-2xl bg-white/75 border border-outline-variant p-4">
            <span className="text-xs font-medium text-on-surface-variant">OA &amp; Interviews</span>
            <div className="mt-1 font-mono text-2xl font-bold text-secondary tabular-nums">
              {stats.interviewing}
            </div>
          </div>
          <div className="rounded-2xl bg-white/75 border border-outline-variant p-4">
            <span className="text-xs font-medium text-on-surface-variant">Offers</span>
            <div className="mt-1 font-mono text-2xl font-bold text-success tabular-nums">
              {stats.offers}
            </div>
          </div>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleAddCustom}
            className="rounded-2xl bg-surface-subtle border border-outline-variant p-5 space-y-4"
          >
            <h3 className="font-headline text-base font-bold text-on-surface">
              Add Off-Campus / Referral Application
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={newCompany}
                onChange={(e) => setNewCompany(e.target.value)}
                placeholder="Company (e.g. Atlassian)"
                className="rounded-xl border border-outline-variant bg-surface px-3.5 py-2 text-sm text-on-surface"
              />
              <input
                type="text"
                required
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                placeholder="Role (e.g. SDE Intern)"
                className="rounded-xl border border-outline-variant bg-surface px-3.5 py-2 text-sm text-on-surface"
              />
              <input
                type="text"
                value={newCompensation}
                onChange={(e) => setNewCompensation(e.target.value)}
                placeholder="CTC / Stipend"
                className="rounded-xl border border-outline-variant bg-surface px-3.5 py-2 text-sm text-on-surface"
              />
              <select
                value={newStage}
                onChange={(e) => setNewStage(e.target.value as TrackerStage)}
                className="rounded-xl border border-outline-variant bg-surface px-3.5 py-2 text-sm text-on-surface"
              >
                {STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={newWorkMode}
                onChange={(e) => setNewWorkMode(e.target.value)}
                className="rounded-xl border border-outline-variant bg-surface px-3.5 py-2 text-sm text-on-surface"
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Onsite">Onsite</option>
              </select>
              <input
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Referral contact, OA link date, or notes..."
                className="flex-1 rounded-xl border border-outline-variant bg-surface px-3.5 py-2 text-sm text-on-surface"
              />
              <button
                type="submit"
                className="btn-aurora-primary rounded-full px-5 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Save to Tracker
              </button>
            </div>
          </form>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {(['All', ...STAGES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStageFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                stageFilter === st
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface border border-outline-variant text-on-surface-variant hover:text-primary'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {prepError && (
          <div className="rounded-xl border border-tertiary/35 bg-wash-rose/70 p-3 flex items-start gap-2.5 text-xs sm:text-sm text-on-surface">
            <AlertCircle className="h-4 w-4 text-tertiary shrink-0 mt-0.5" />
            <span>{prepError}</span>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl border border-outline-variant p-10 text-center space-y-2">
          <p className="font-headline text-lg font-bold text-on-surface">
            No applications in this stage yet
          </p>
          <p className="text-sm text-on-surface-variant max-w-md mx-auto">
            Click &quot;Add Application&quot; above or save/apply to roles in the Jobs board to
            populate your placement tracker automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((appItem) => {
            const prep = prepPlans[appItem.id];
            const isLoadingPrep = loadingPrepId === appItem.id;
            return (
              <div
                key={appItem.id}
                className="glass-panel rounded-2xl border border-outline-variant p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                      <span className="font-semibold text-primary">{appItem.company}</span>
                      <span>·</span>
                      <span>{appItem.workMode}</span>
                      <span>·</span>
                      <span className="font-mono text-secondary font-semibold">
                        {appItem.compensation}
                      </span>
                      <span>·</span>
                      <span className="font-mono">{appItem.appliedDate}</span>
                    </div>
                    <h3 className="font-headline text-lg font-bold text-on-surface mt-0.5">
                      {appItem.role}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Stage for ${appItem.role}`}
                      value={appItem.stage}
                      onChange={(e) => updateStage(appItem.id, e.target.value as TrackerStage)}
                      className="rounded-full border border-outline-variant bg-surface px-3.5 py-1.5 text-xs font-semibold text-on-surface"
                    >
                      {STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      disabled={isLoadingPrep}
                      onClick={() => handleGeneratePrep(appItem)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary/15 whitespace-nowrap"
                    >
                      {isLoadingPrep ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Generating...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>AI Round Prep</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      aria-label={`Remove ${appItem.role}`}
                      onClick={() => deleteEntry(appItem.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant hover:text-tertiary hover:border-tertiary/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={appItem.notes}
                  onChange={(e) => updateNotes(appItem.id, e.target.value)}
                  placeholder="Add OA score, interviewer notes, or follow-up reminder..."
                  className="w-full rounded-xl border border-outline-variant bg-surface-subtle px-3.5 py-2 text-xs text-on-surface focus:border-primary focus:outline-none"
                />

                {prep && (
                  <div className="rounded-xl bg-wash-lavender/45 border border-primary/20 p-4 space-y-3">
                    <p className="text-xs sm:text-sm font-medium text-on-surface">
                      {prep.focusSummary}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="font-semibold text-primary block mb-1">
                          Round Prep Checklist
                        </span>
                        <ul className="space-y-1 text-on-surface">
                          {prep.checklist.map((item, idx) => (
                            <li key={idx}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <span className="font-semibold text-secondary block mb-1">
                          Likely Questions
                        </span>
                        <ul className="space-y-1 text-on-surface">
                          {prep.likelyQuestions.map((q, idx) => (
                            <li key={idx}>• {q}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
