import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Loader2,
  Map as MapIcon,
  Sparkles,
} from 'lucide-react';

interface RoadmapPhase {
  weekLabel: string;
  title: string;
  focusArea: string;
  tasks: string[];
  projectMilestone: string;
  freeResources: string[];
}

interface AiRoadmapResult {
  roleTitle: string;
  summary: string;
  targetCompensationBand: string;
  phases: RoadmapPhase[];
}

export const CareerRoadmapPanel: React.FC = () => {
  const [targetRole, setTargetRole] = useState('Full-Stack Developer');
  const [currentLevel, setCurrentLevel] = useState('Intermediate / 3rd Year Student');
  const [hoursPerWeek, setHoursPerWeek] = useState(14);
  const [weeks, setWeeks] = useState(8);
  const [currentSkills, setCurrentSkills] = useState('HTML, CSS, JavaScript, Basic React, Core Java');
  const [goal, setGoal] = useState('Build 2 deployed projects and crack a product internship');

  const [roadmap, setRoadmap] = useState<AiRoadmapResult | null>(() => {
    try {
      const raw = localStorage.getItem('careernest_ai_roadmap');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [completedTasks, setCompletedTasks] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('careernest_roadmap_done_tasks');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (roadmap) localStorage.setItem('careernest_ai_roadmap', JSON.stringify(roadmap));
    } catch {
      // ignore
    }
  }, [roadmap]);

  useEffect(() => {
    try {
      localStorage.setItem('careernest_roadmap_done_tasks', JSON.stringify(completedTasks));
    } catch {
      // ignore
    }
  }, [completedTasks]);

  const progress = useMemo(() => {
    if (!roadmap) return { total: 0, done: 0, pct: 0 };
    let total = 0;
    let done = 0;
    roadmap.phases.forEach((p, pIdx) => {
      p.tasks.forEach((_, tIdx) => {
        total += 1;
        if (completedTasks.includes(`${pIdx}-${tIdx}`)) done += 1;
      });
    });
    return {
      total,
      done,
      pct: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  }, [roadmap, completedTasks]);

  const toggleTask = (key: string) => {
    setCompletedTasks((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/roadmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetRole,
          currentLevel,
          hoursPerWeek,
          weeks,
          currentSkills,
          goal,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate Career Roadmap.');
      }
      setRoadmap(data as AiRoadmapResult);
      setCompletedTasks([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Roadmap service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-6">
      <form
        onSubmit={handleGenerate}
        className="glass-panel rounded-[26px] border border-outline-variant p-6 sm:p-8 space-y-5"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
              <MapIcon className="h-3.5 w-3.5" />
              Personalized Execution Plan
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-on-surface mt-1">
              AI Career Roadmap
            </h2>
            <p className="text-sm text-on-surface-variant mt-1 max-w-2xl">
              Generate a week-by-week learning schedule, real project milestones, and free study
              resources tailored to your weekly hours and placement timeline.
            </p>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-aurora-primary inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Building Roadmap...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>{roadmap ? 'Regenerate AI Roadmap' : 'Generate AI Roadmap'}</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-on-surface">Target Role</span>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-on-surface">Current Standing</span>
            <select
              value={currentLevel}
              onChange={(e) => setCurrentLevel(e.target.value)}
              className="w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
            >
              <option>Beginner / 1st-2nd Year</option>
              <option>Intermediate / 3rd Year Student</option>
              <option>Final Year Placement Sprint</option>
              <option>Fresher Graduate (Job Hunt)</option>
            </select>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-on-surface">Hours / Week</span>
            <input
              type="number"
              min={2}
              max={50}
              value={hoursPerWeek}
              onChange={(e) => setHoursPerWeek(Math.max(2, Number(e.target.value) || 10))}
              className="w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-on-surface">Timeline (Weeks)</span>
            <select
              value={weeks}
              onChange={(e) => setWeeks(Number(e.target.value))}
              className="w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-sm text-on-surface focus:border-primary focus:outline-none"
            >
              <option value={4}>4 Weeks (Crash Sprint)</option>
              <option value={8}>8 Weeks (Standard)</option>
              <option value={12}>12 Weeks (Deep Mastery)</option>
              <option value={16}>16 Weeks (Semester Plan)</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-on-surface">Skills You Already Know</span>
            <input
              type="text"
              value={currentSkills}
              onChange={(e) => setCurrentSkills(e.target.value)}
              placeholder="e.g. Python, SQL, Git, basic HTML/CSS"
              className="w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-on-surface">Primary Outcome Goal</span>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g. Crack product internships or off-campus fresher offers"
              className="w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
        </div>

        {error && (
          <div className="rounded-xl border border-tertiary/35 bg-wash-rose/70 p-4 flex items-start gap-3 text-sm text-on-surface">
            <AlertCircle className="h-4 w-4 text-tertiary shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {/* Generated Phases Output */}
      {roadmap && (
        <div className="space-y-5">
          <div className="glass-panel rounded-2xl border border-outline-variant p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="font-mono text-xs font-semibold text-secondary">
                TARGET BAND · {roadmap.targetCompensationBand}
              </span>
              <h3 className="font-headline text-xl sm:text-2xl font-bold text-on-surface mt-0.5">
                {roadmap.roleTitle}
              </h3>
              <p className="text-sm text-on-surface-variant mt-1 max-w-2xl">
                {roadmap.summary}
              </p>
            </div>
            <div className="min-w-[180px] rounded-xl bg-wash-lavender/65 border border-primary/20 p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-primary">
                <span>Checklist Progress</span>
                <span className="font-mono tabular-nums">{progress.pct}%</span>
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-white overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${progress.pct}%` }}
                />
              </div>
              <span className="mt-1.5 block text-[11px] font-mono text-on-surface-variant">
                {progress.done} of {progress.total} milestones done
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {roadmap.phases.map((phase, pIdx) => (
              <article
                key={pIdx}
                className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-outline-variant/60 pb-3">
                  <div>
                    <span className="font-mono text-xs font-semibold text-primary">
                      {phase.weekLabel}
                    </span>
                    <h4 className="font-headline text-lg font-bold text-on-surface mt-0.5">
                      {phase.title}
                    </h4>
                  </div>
                  <span className="rounded-full bg-wash-mint px-3 py-1 text-xs font-semibold text-secondary">
                    {phase.focusArea}
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-7 space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                      Action Checklist
                    </span>
                    <div className="space-y-2">
                      {phase.tasks.map((task, tIdx) => {
                        const key = `${pIdx}-${tIdx}`;
                        const done = completedTasks.includes(key);
                        return (
                          <label
                            key={key}
                            className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
                              done
                                ? 'border-secondary/40 bg-wash-mint/55'
                                : 'border-outline-variant bg-surface hover:bg-surface-subtle'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={done}
                              onChange={() => toggleTask(key)}
                              className="mt-0.5 h-4 w-4 accent-secondary"
                            />
                            <span
                              className={`text-sm ${
                                done ? 'line-through text-on-surface-variant' : 'text-on-surface'
                              }`}
                            >
                              {task}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-4">
                    <div className="rounded-xl bg-wash-lavender/50 border border-primary/20 p-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Deliverable Project Milestone</span>
                      </span>
                      <p className="mt-1.5 text-sm font-medium text-on-surface leading-relaxed">
                        {phase.projectMilestone}
                      </p>
                    </div>

                    <div className="rounded-xl bg-surface-subtle border border-outline-variant p-4 space-y-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant">
                        <BookOpen className="h-3.5 w-3.5 text-secondary" />
                        <span>Recommended Free Resources</span>
                      </span>
                      <ul className="space-y-1 text-xs text-on-surface leading-relaxed">
                        {phase.freeResources.map((r, rIdx) => (
                          <li key={rIdx}>• {r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
