import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Loader2,
  Radar,
  Sparkles,
} from 'lucide-react';

interface AiSkillGapResult {
  matchScore: number;
  summary: string;
  matchedSkills: string[];
  criticalMissing: { skill: string; whyItMatters: string; freeResource: string }[];
  niceToHave: string[];
  learningOrder: string[];
  bridgeProjects: { title: string; description: string; skillsCovered: string[] }[];
}

interface AiSkillGapWidgetProps {
  defaultRoleTitle: string;
  checkedSkillLabels: string[];
}

export const AiSkillGapWidget: React.FC<AiSkillGapWidgetProps> = ({
  defaultRoleTitle,
  checkedSkillLabels,
}) => {
  const [targetRole, setTargetRole] = useState(defaultRoleTitle);
  const [currentSkillsText, setCurrentSkillsText] = useState(
    checkedSkillLabels.length > 0
      ? checkedSkillLabels.join(', ')
      : 'React, JavaScript, HTML/CSS, SQL, Git'
  );
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState<AiSkillGapResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTargetRole(defaultRoleTitle);
  }, [defaultRoleTitle]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/skill-gap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetRole,
          currentSkillsText,
          jobDescription,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not run AI Skill Gap analysis.');
      }
      setResult(data as AiSkillGapResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach Skill Gap AI service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel rounded-2xl border border-primary/25 p-6 sm:p-8 space-y-5 mb-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <Radar className="h-3.5 w-3.5" />
            AI Skill Gap Analyzer
          </span>
          <h3 className="font-headline text-xl font-bold text-on-surface mt-1">
            Compare your skills against a real role or job description
          </h3>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
            Sync your checked skills or paste any internship/job description to uncover critical
            gaps, learning order, and project ideas.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setCurrentSkillsText(
              checkedSkillLabels.length > 0
                ? checkedSkillLabels.join(', ')
                : currentSkillsText
            )
          }
          className="rounded-full border border-outline-variant bg-surface px-3.5 py-1.5 text-xs font-semibold text-primary hover:bg-wash-lavender whitespace-nowrap shrink-0"
        >
          Sync Checked Skills ({checkedSkillLabels.length})
        </button>
      </div>

      <form onSubmit={handleAnalyze} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-on-surface">Target Role</span>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Frontend Developer, Data Analyst, Backend SDE"
              className="w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-on-surface">Your Current Skills / Tools</span>
            <input
              type="text"
              value={currentSkillsText}
              onChange={(e) => setCurrentSkillsText(e.target.value)}
              placeholder="React, TypeScript, Node.js, SQL..."
              className="w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-on-surface">
            Target Job Description (optional)
          </span>
          <textarea
            rows={3}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste requirements from a job posting for pinpoint matching, or leave blank for standard fresher benchmarks..."
            className="w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2 text-xs sm:text-sm text-on-surface focus:border-primary focus:outline-none"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-on-surface-variant">
            Produces a match score, critical missing skills, learning order &amp; bridge projects.
          </span>
          <button
            type="submit"
            disabled={loading}
            className="btn-aurora-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analyzing Gaps...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Run AI Skill Gap Audit</span>
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-tertiary/35 bg-wash-rose/70 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-on-surface">
          <AlertCircle className="h-4 w-4 text-tertiary shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="pt-4 border-t border-outline-variant space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl bg-wash-mint/55 border border-secondary/25 p-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-secondary">
                AI Role Match Estimate
              </span>
              <p className="text-sm text-on-surface mt-1 leading-relaxed">{result.summary}</p>
            </div>
            <div className="shrink-0 text-right">
              <div className="font-mono text-3xl font-bold text-secondary tabular-nums">
                {result.matchScore}%
              </div>
              <span className="text-[11px] font-medium text-on-surface-variant">Match Score</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="space-y-3">
              <h4 className="font-headline text-sm font-bold text-tertiary">
                Critical Missing Skills
              </h4>
              <div className="space-y-2.5">
                {result.criticalMissing.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-outline-variant bg-surface p-3.5 space-y-1"
                  >
                    <span className="font-semibold text-sm text-on-surface block">
                      {item.skill}
                    </span>
                    <p className="text-xs text-on-surface-variant">{item.whyItMatters}</p>
                    <p className="text-xs font-medium text-primary flex items-center gap-1.5 pt-0.5">
                      <BookOpen className="h-3.5 w-3.5 shrink-0" />
                      <span>Free Resource: {item.freeResource}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-headline text-sm font-bold text-secondary mb-2">
                  Sensible Learning Order
                </h4>
                <ol className="space-y-1.5 text-xs sm:text-sm text-on-surface">
                  {result.learningOrder.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-mono font-bold text-primary">{idx + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <h4 className="font-headline text-sm font-bold text-on-surface mb-2">
                  Bridge Project Ideas
                </h4>
                <div className="space-y-2">
                  {result.bridgeProjects.map((bp, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-outline-variant bg-surface-subtle p-3.5"
                    >
                      <span className="font-semibold text-xs sm:text-sm text-on-surface flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-secondary shrink-0" />
                        {bp.title}
                      </span>
                      <p className="text-xs text-on-surface-variant mt-1">{bp.description}</p>
                      <p className="text-[11px] font-mono text-primary mt-1.5">
                        Covers: {bp.skillsCovered.join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
