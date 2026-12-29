import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';

interface CareerTwinReport {
  readinessScore: number;
  headline: string;
  personaSummary: string;
  targetRoleFit: string;
  strengths: string[];
  blindSpots: string[];
  immediateMoves: { title: string; impact: string; eta: string }[];
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface AiCareerTwinPanelProps {
  studentName?: string | null;
  userCgpa: number;
  checkedSkillsCount: number;
  checkedSkillLabels: string[];
  projectsCount: number;
  atsScore: number;
  appliedCount: number;
  savedCount: number;
  onJumpToTab: (tab: 'roadmap' | 'skills' | 'tracker' | 'ats') => void;
}

const STARTER_PROMPTS = [
  'What is my biggest bottleneck for clearing technical interviews?',
  'Suggest a 14-day sprint to make my profile stand out for SDE roles.',
  'How should I explain my college projects to recruiters?',
];

export const AiCareerTwinPanel: React.FC<AiCareerTwinPanelProps> = ({
  studentName,
  userCgpa,
  checkedSkillsCount,
  checkedSkillLabels,
  projectsCount,
  atsScore,
  appliedCount,
  savedCount,
  onJumpToTab,
}) => {
  const [targetRole, setTargetRole] = useState<string>(() => {
    try {
      return localStorage.getItem('careernest_twin_role') || 'Full-Stack Developer';
    } catch {
      return 'Full-Stack Developer';
    }
  });
  const [degree, setDegree] = useState<string>(() => {
    try {
      return localStorage.getItem('careernest_twin_degree') || 'B.Tech Computer Science';
    } catch {
      return 'B.Tech Computer Science';
    }
  });
  const [batch, setBatch] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('careernest_twin_batch')) || 2026;
    } catch {
      return 2026;
    }
  });
  const [goalNotes, setGoalNotes] = useState<string>(() => {
    try {
      return (
        localStorage.getItem('careernest_twin_notes') ||
        'Targeting summer internships and product engineering campus placements.'
      );
    } catch {
      return '';
    }
  });

  const [report, setReport] = useState<CareerTwinReport | null>(() => {
    try {
      const raw = localStorage.getItem('careernest_twin_report');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loadingReport, setLoadingReport] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = localStorage.getItem('careernest_twin_chat');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('careernest_twin_role', targetRole);
      localStorage.setItem('careernest_twin_degree', degree);
      localStorage.setItem('careernest_twin_batch', String(batch));
      localStorage.setItem('careernest_twin_notes', goalNotes);
    } catch {
      // ignore
    }
  }, [targetRole, degree, batch, goalNotes]);

  useEffect(() => {
    try {
      if (report) localStorage.setItem('careernest_twin_report', JSON.stringify(report));
    } catch {
      // ignore
    }
  }, [report]);

  useEffect(() => {
    try {
      localStorage.setItem('careernest_twin_chat', JSON.stringify(messages.slice(-14)));
    } catch {
      // ignore
    }
  }, [messages]);

  const handleDiagnoseTwin = async () => {
    setLoadingReport(true);
    setReportError(null);
    try {
      const res = await fetch('/api/ai/career-twin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: studentName || 'Student',
          targetRole,
          batch,
          cgpa: userCgpa,
          degree,
          skills: checkedSkillLabels,
          projectsCount,
          atsScore,
          appliedCount,
          savedCount,
          goalNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not sync AI Career Twin right now.');
      }
      setReport(data as CareerTwinReport);
    } catch (err) {
      setReportError(
        err instanceof Error ? err.message : 'Unable to reach AI Career Twin service.'
      );
    } finally {
      setLoadingReport(false);
    }
  };

  const handleSendChat = async (overrideText?: string) => {
    const text = (overrideText ?? chatInput).trim();
    if (!text || sendingChat) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text }];
    setMessages(nextMessages);
    if (!overrideText) setChatInput('');
    setSendingChat(true);
    setChatError(null);

    try {
      const res = await fetch('/api/ai/twin-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages,
          profileContext: {
            targetRole,
            cgpa: userCgpa,
            batch,
            skills: checkedSkillLabels,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI Career Twin could not respond.');
      }
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : 'Failed to communicate with AI Career Twin.'
      );
    } finally {
      setSendingChat(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Overview + Live Telemetry Cards */}
      <div className="glass-panel rounded-[26px] border border-outline-variant p-6 sm:p-8 space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
              <Bot className="h-3.5 w-3.5" />
              Live Student Digital Twin
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-on-surface mt-1">
              AI Career Twin
            </h2>
            <p className="text-sm text-on-surface-variant mt-1 max-w-2xl">
              Your Career Twin continuously combines your CGPA, skill checklist, ATS score, and
              placement pipeline to pinpoint readiness gaps and coach your next move.
            </p>
          </div>
          <button
            type="button"
            disabled={loadingReport}
            onClick={handleDiagnoseTwin}
            className="btn-aurora-primary inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {loadingReport ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analyzing Profile...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>{report ? 'Refresh Twin Diagnosis' : 'Generate AI Career Twin'}</span>
              </>
            )}
          </button>
        </div>

        {/* Live Context Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-white/75 border border-outline-variant p-4">
            <span className="text-xs font-medium text-on-surface-variant">Current CGPA</span>
            <div className="mt-1 font-mono text-xl font-bold text-on-surface tabular-nums">
              {userCgpa.toFixed(2)} / 10
            </div>
          </div>
          <div className="rounded-2xl bg-white/75 border border-outline-variant p-4">
            <span className="text-xs font-medium text-on-surface-variant">Verified Skills</span>
            <div className="mt-1 font-mono text-xl font-bold text-primary tabular-nums">
              {checkedSkillsCount} checked
            </div>
          </div>
          <div className="rounded-2xl bg-white/75 border border-outline-variant p-4">
            <span className="text-xs font-medium text-on-surface-variant">ATS Readiness</span>
            <div className="mt-1 font-mono text-xl font-bold text-secondary tabular-nums">
              {atsScore} / 100
            </div>
          </div>
          <div className="rounded-2xl bg-white/75 border border-outline-variant p-4">
            <span className="text-xs font-medium text-on-surface-variant">Pipeline Tracked</span>
            <div className="mt-1 font-mono text-xl font-bold text-on-surface tabular-nums">
              {appliedCount} applied · {savedCount} saved
            </div>
          </div>
        </div>

        {/* Editable Twin Parameters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-on-surface">Target Role</span>
            <input
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Full-Stack Developer"
              className="w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-on-surface">Degree &amp; Specialization</span>
            <input
              type="text"
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              placeholder="e.g. B.Tech CSE"
              className="w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-on-surface">Graduation Batch</span>
            <select
              value={batch}
              onChange={(e) => setBatch(Number(e.target.value))}
              className="w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
            >
              {[2024, 2025, 2026, 2027, 2028].map((yr) => (
                <option key={yr} value={yr}>
                  Batch {yr}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-on-surface">
            Career Goals &amp; Upcoming Placement Priorities
          </span>
          <input
            type="text"
            value={goalNotes}
            onChange={(e) => setGoalNotes(e.target.value)}
            placeholder="Describe what roles, timelines, or target companies you are aiming for..."
            className="w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
          />
        </label>

        {reportError && (
          <div className="rounded-xl border border-tertiary/35 bg-wash-rose/70 p-4 flex items-start gap-3 text-sm text-on-surface">
            <AlertCircle className="h-4 w-4 text-tertiary shrink-0 mt-0.5" />
            <span>{reportError}</span>
          </div>
        )}
      </div>

      {/* Twin Diagnosis Output */}
      {report && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 glass-panel rounded-2xl border border-outline-variant p-6 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                Twin Readiness Index
              </span>
              <span className="font-mono text-xs font-semibold text-secondary">
                {targetRole}
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-display text-5xl font-bold text-on-surface tabular-nums">
                {report.readinessScore}
              </span>
              <span className="text-base text-on-surface-variant">/ 100</span>
            </div>

            <div className="h-2 w-full rounded-full bg-surface-container overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, report.readinessScore))}%` }}
              />
            </div>

            <div>
              <h3 className="font-headline text-lg font-bold text-on-surface">
                {report.headline}
              </h3>
              <p className="mt-1.5 text-sm text-on-surface-variant leading-relaxed">
                {report.personaSummary}
              </p>
              <p className="mt-2.5 text-xs font-semibold text-primary">
                Role Fit: {report.targetRoleFit}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => onJumpToTab('roadmap')}
                className="rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary/15"
              >
                Open Career Roadmap →
              </button>
              <button
                type="button"
                onClick={() => onJumpToTab('skills')}
                className="rounded-full bg-secondary/10 px-3.5 py-1.5 text-xs font-semibold text-secondary hover:bg-secondary/15"
              >
                Analyze Skill Gaps →
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="glass-panel rounded-2xl border border-outline-variant p-5 space-y-3">
                <h4 className="font-headline text-sm font-bold text-secondary flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Verified Strengths</span>
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-on-surface leading-relaxed">
                  {report.strengths.map((s, idx) => (
                    <li key={idx}>• {s}</li>
                  ))}
                </ul>
              </div>

              <div className="glass-panel rounded-2xl border border-outline-variant p-5 space-y-3">
                <h4 className="font-headline text-sm font-bold text-tertiary flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  <span>Placement Blind Spots</span>
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-on-surface leading-relaxed">
                  {report.blindSpots.map((b, idx) => (
                    <li key={idx}>• {b}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-4">
              <h4 className="font-headline text-base font-bold text-on-surface flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span>Next 3 High-Impact Moves</span>
              </h4>
              <div className="space-y-3">
                {report.immediateMoves.map((mv, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-surface-subtle border border-outline-variant p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                  >
                    <div>
                      <span className="font-semibold text-sm text-on-surface block">
                        {mv.title}
                      </span>
                      <span className="text-xs text-on-surface-variant">{mv.impact}</span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-primary shrink-0">
                      {mv.eta}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ask Your Career Twin Mentor Chat */}
      <div className="glass-panel rounded-2xl border border-outline-variant p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-headline text-xl font-bold text-on-surface flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              <span>Ask Your AI Career Twin</span>
            </h3>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
              Ask tailored questions about projects, resume positioning, DSA vs dev balance, or
              target company prep.
            </p>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              className="text-xs font-semibold text-on-surface-variant hover:text-tertiary"
            >
              Clear thread
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {STARTER_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              disabled={sendingChat}
              onClick={() => handleSendChat(p)}
              className="rounded-full border border-outline-variant bg-white/80 px-3.5 py-1.5 text-xs font-medium text-on-surface hover:border-primary/40 hover:text-primary transition-colors"
            >
              {p}
            </button>
          ))}
        </div>

        {messages.length > 0 && (
          <div className="max-h-96 overflow-y-auto space-y-3 rounded-2xl border border-outline-variant bg-surface-subtle p-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'ml-auto max-w-[85%] bg-primary text-on-primary'
                    : 'mr-auto max-w-[90%] bg-surface border border-outline-variant text-on-surface'
                }`}
              >
                {m.text}
              </div>
            ))}
            {sendingChat && (
              <div className="mr-auto inline-flex items-center gap-2 rounded-xl bg-surface border border-outline-variant px-4 py-2.5 text-xs text-on-surface-variant">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                <span>Career Twin is thinking...</span>
              </div>
            )}
          </div>
        )}

        {chatError && (
          <div className="rounded-xl border border-tertiary/35 bg-wash-rose/70 p-3 flex items-start gap-2.5 text-xs sm:text-sm text-on-surface">
            <AlertCircle className="h-4 w-4 text-tertiary shrink-0 mt-0.5" />
            <span>{chatError}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendChat();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask your AI Career Twin anything about placements, projects, or offers..."
            className="flex-1 rounded-full border border-outline-variant bg-surface px-4 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={sendingChat || !chatInput.trim()}
            className="btn-aurora-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </section>
  );
};
