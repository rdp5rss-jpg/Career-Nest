import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileText,
  Loader2,
  Mic,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { INTERVIEW_TRACKS, RESUME_TEMPLATES } from '../data/careerData';
import { ToolAfterBanner, ToolOverviewHeader } from '../components/ToolOverviewBlocks';
import { ApiError, api } from '../services/api';
import type { AuthUser, InterviewFeedbackResult, PageRoute, ToolTabId } from '../types';

interface TemplatesPageProps {
  onNavigate: (page: PageRoute, toolTab?: ToolTabId) => void;
  initialSection?: 'templates' | 'interviews';
  currentUser?: AuthUser | null;
  studentName?: string | null;
  onNotify?: (msg: string, tone?: 'success' | 'error' | 'info') => void;
}

const ORDERED_TEMPLATE_IDS = ['template-01', 'template-02', 'template-03', 'template-04', 'template-05'];

const TEMPLATE_SUBTITLES: Record<string, string> = {
  'template-01': 'Product & Frontend Engineer (Template 01)',
  'template-02': 'Data Analyst & QA Fresher (Template 02)',
  'template-03': 'Campus & Hackathon Builder (Template 03)',
  'template-04': 'Applied AI / ML Engineer (Template 04)',
  'template-05': 'Systems & Full-Stack SDE (Template 05)',
};

export const TemplatesPage: React.FC<TemplatesPageProps> = ({
  onNavigate,
  initialSection = 'templates',
  currentUser,
  studentName,
  onNotify,
}) => {
  const orderedTemplates = useMemo(
    () =>
      [...RESUME_TEMPLATES].sort(
        (a, b) => ORDERED_TEMPLATE_IDS.indexOf(a.id) - ORDERED_TEMPLATE_IDS.indexOf(b.id)
      ),
    []
  );

  // Section tabs
  const [section, setSection] = useState<'templates' | 'interviews'>(initialSection);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  // Resume Templates state
  const [selectedTemplateId, setSelectedTemplateId] = useState(orderedTemplates[0].id);
  const [codeFormat, setCodeFormat] = useState<'preview' | 'markdown' | 'latex'>('preview');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedTemplate =
    orderedTemplates.find((t) => t.id === selectedTemplateId) || orderedTemplates[0];

  const handleCopy = async (format: 'markdown' | 'latex') => {
    const content =
      format === 'latex' ? selectedTemplate.latexSource : selectedTemplate.markdownSource;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(`${selectedTemplate.id}-${format}`);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback: ignore if clipboard blocked
    }
  };

  const buildPrintableHtml = (tplId: string) => {
    const tpl = orderedTemplates.find((t) => t.id === tplId) || selectedTemplate;
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${TEMPLATE_SUBTITLES[tpl.id] || tpl.name} — Career Nest ATS Resume</title>
<style>
  @page { size: A4; margin: 16mm; }
  body { font-family: Arial, Helvetica, sans-serif; color: #111827; max-width: 760px; margin: 28px auto; padding: 0 20px; line-height: 1.5; }
  h1 { font-size: 20px; border-bottom: 1.5px solid #111827; padding-bottom: 6px; margin-bottom: 14px; }
  h2 { font-size: 12.5px; text-transform: uppercase; letter-spacing: 0.06em; color: #374151; margin-top: 16px; margin-bottom: 6px; border-bottom: 1px solid #e5e7eb; padding-bottom: 3px; }
  p { margin: 4px 0; font-size: 13px; }
</style>
</head>
<body>
${tpl.sections
  .map(
    (s, idx) =>
      `${idx === 0 ? `<h1>${s.heading}</h1>` : `<h2>${s.heading}</h2>`}${s.lines
        .map((l) => `<p>${l}</p>`)
        .join('')}`
  )
  .join('\n')}
</body>
</html>`;
  };

  const handlePrintPdf = (tplId: string) => {
    const html = buildPrintableHtml(tplId);
    const win = window.open('', '_blank', 'width=860,height=900');
    if (!win) {
      onNotify?.('Allow pop-ups to open the print-ready PDF dialog, or download HTML.', 'info');
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    window.setTimeout(() => {
      win.print();
    }, 250);
  };

  const handleDownloadTemplate = (tplId: string) => {
    const tpl = orderedTemplates.find((t) => t.id === tplId) || selectedTemplate;
    const htmlContent = buildPrintableHtml(tplId);
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${tpl.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-ats-resume.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handlePrintInterviewPdf = () => {
    const win = window.open('', '_blank', 'width=860,height=900');
    if (!win) {
      handleDownloadInterviewGuide();
      return;
    }
    const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><title>${currentTrack.label} — Study Guide</title>
<style>
@page { size: A4; margin: 16mm; }
body { font-family: Arial, Helvetica, sans-serif; color: #111827; max-width: 760px; margin: 24px auto; line-height: 1.55; }
h1 { font-size: 20px; margin-bottom: 4px; }
.sub { color: #4b5563; font-size: 13px; margin-bottom: 18px; }
.q { margin-bottom: 18px; padding-bottom: 12px; border-bottom: 1px solid #e5e7eb; }
h2 { font-size: 14px; margin: 0 0 6px; }
ul { margin: 6px 0; padding-left: 18px; font-size: 12.5px; }
p { font-size: 12.5px; margin: 6px 0; }
</style></head><body>
<h1>Career Nest — ${currentTrack.label}</h1>
<p class="sub">${currentTrack.description}</p>
${currentTrack.questions
  .map(
    (q, i) => `<div class="q">
<h2>Q${i + 1}. ${q.prompt} (${q.companyTag} · ${q.timeMinutes} min)</h2>
<ul>${q.keySignals.map((s) => `<li>${s}</li>`).join('')}</ul>
<p><strong>Sample Strong Outline:</strong> ${q.sampleOutline}</p>
</div>`
  )
  .join('')}
</body></html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    window.setTimeout(() => win.print(), 250);
  };

  const handleDownloadInterviewGuide = () => {
    const guideText = [
      `Career Nest — Placement Preparation Study Guide`,
      `Track: ${currentTrack.label}`,
      `${currentTrack.description}`,
      ``,
      ...currentTrack.questions.flatMap((q, i) => [
        `Question ${i + 1}: ${q.prompt} (${q.companyTag} · ${q.timeMinutes} min)`,
        `What interviewers look for:`,
        ...q.keySignals.map((sig) => `  - ${sig}`),
        `Sample strong outline:`,
        `  ${q.sampleOutline}`,
        ``,
      ]),
    ].join('\n');
    const blob = new Blob([guideText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `careernest-${currentTrack.id}-study-guide.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const scrollToEl = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Mock Interview Studio state
  const [trackId, setTrackId] = useState(INTERVIEW_TRACKS[0].id);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [showOutline, setShowOutline] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(INTERVIEW_TRACKS[0].questions[0].timeMinutes * 60);
  const [aiFeedback, setAiFeedback] = useState<InterviewFeedbackResult | null>(null);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const saveTimeoutRef = useRef<number | null>(null);
  const notesStorageKey = currentUser?.id
    ? `careernest_user_${currentUser.id}_interview_notes`
    : 'careernest_guest_interview_notes';
  const [notes, setNotes] = useState<Record<string, string>>(() => {
    if (currentUser?.interviewNotes) return currentUser.interviewNotes;
    try {
      const saved = localStorage.getItem(notesStorageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    if (currentUser?.interviewNotes) {
      setNotes((prev) => ({ ...prev, ...currentUser.interviewNotes }));
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(notesStorageKey, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes, notesStorageKey]);

  const currentTrack =
    INTERVIEW_TRACKS.find((t) => t.id === trackId) || INTERVIEW_TRACKS[0];
  const currentQuestion =
    currentTrack.questions[questionIdx] || currentTrack.questions[0];

  const handleNoteChange = (qId: string, value: string) => {
    setNotes((prev) => ({ ...prev, [qId]: value }));
    if (currentUser) {
      if (saveTimeoutRef.current) window.clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = window.setTimeout(() => {
        api.student.saveInterviewNote(qId, value).catch((err) =>
          onNotify?.(
            err instanceof ApiError ? err.message : 'Could not save your interview notes.',
            'error'
          )
        );
      }, 800);
    }
  };

  const handleRequestAiFeedback = async () => {
    const noteText = (notes[currentQuestion.id] || '').trim();
    if (noteText.length < 10) {
      onNotify?.('Write at least a short outline (10+ chars) in the scratchpad first.', 'info');
      return;
    }
    setLoadingFeedback(true);
    try {
      const res = await api.ai.interviewFeedback({
        question: currentQuestion.prompt,
        companyTag: currentQuestion.companyTag,
        trackLabel: currentTrack.label,
        keySignals: currentQuestion.keySignals,
        sampleOutline: currentQuestion.sampleOutline,
        userNotes: noteText,
      });
      setAiFeedback(res.feedback);
    } catch (err) {
      onNotify?.(
        err instanceof ApiError ? err.message : 'Unable to evaluate answer right now.',
        'error'
      );
    } finally {
      setLoadingFeedback(false);
    }
  };

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const selectTrackAndQuestion = (newTrackId: string, qIndex: number) => {
    const t = INTERVIEW_TRACKS.find((tr) => tr.id === newTrackId) || INTERVIEW_TRACKS[0];
    const q = t.questions[qIndex] || t.questions[0];
    setTrackId(newTrackId);
    setQuestionIdx(qIndex);
    setShowOutline(false);
    setAiFeedback(null);
    setTimerRunning(false);
    setSecondsLeft(q.timeMinutes * 60);
  };

  const formattedTime = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Mode Switcher */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-on-surface">
            {section === 'templates' ? 'Resume Templates' : 'Placement Preparation'}
          </h1>
          <p className="text-sm sm:text-base text-on-surface-variant mt-1.5 max-w-2xl">
            {section === 'templates'
              ? 'Download a clean, ATS-friendly resume format and fill it in.'
              : 'Practise common interview questions for your role and download guides to study offline.'}
          </p>
          {section === 'templates' ? (
            <button
              type="button"
              onClick={() => onNavigate('tools', 'ats')}
              className="btn-aurora-primary mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold whitespace-nowrap"
            >
              <span>Check my resume score</span>
              <span aria-hidden="true">→</span>
            </button>
          ) : !studentName ? (
            <p className="mt-2 text-xs sm:text-sm text-on-surface-variant">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="font-semibold text-primary hover:underline"
              >
                Log in
              </button>
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSection('templates')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              section === 'templates'
                ? 'bg-primary text-on-primary shadow-xs'
                : 'bg-surface border border-outline-variant text-on-surface-variant hover:bg-wash-lavender'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Resume Templates ({RESUME_TEMPLATES.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('interviews')}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              section === 'interviews'
                ? 'bg-secondary text-on-secondary shadow-xs'
                : 'bg-surface border border-outline-variant text-on-surface-variant hover:bg-wash-mint'
            }`}
          >
            <Mic className="h-3.5 w-3.5" />
            <span>Placement Preparation</span>
          </button>
        </div>
      </div>

      {/* SECTION A: RESUME TEMPLATES */}
      {section === 'templates' && (
        <div className="space-y-8">
          {/* 5-Template Showcase Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {orderedTemplates.map((tpl) => {
              const active = tpl.id === selectedTemplate.id;
              return (
                <article
                  key={tpl.id}
                  className={`glass-card rounded-[22px] p-6 flex flex-col justify-between transition-all ${
                    active ? 'ring-2 ring-primary/50' : ''
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold text-primary">
                      ATS-Friendly · Print PDF / HTML / LaTeX
                    </div>
                    <h2 className="font-display text-xl font-bold text-on-surface mt-1.5">
                      {TEMPLATE_SUBTITLES[tpl.id] || tpl.name}
                    </h2>
                    <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
                      Single-column ATS layout ready for print-to-PDF, Markdown, or LaTeX editing.
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-outline-variant flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTemplateId(tpl.id);
                        setCodeFormat('preview');
                        scrollToEl('template-viewer');
                      }}
                      className="btn-aurora-glass flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>View</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePrintPdf(tpl.id)}
                      className="btn-aurora-primary flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Save PDF</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Interactive Live Viewer */}
          <div id="template-viewer" className="glass-panel rounded-2xl border border-outline-variant p-6 space-y-5 scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-4">
              <div>
                <h2 className="font-headline text-xl font-bold text-on-surface">
                  {TEMPLATE_SUBTITLES[selectedTemplate.id] || selectedTemplate.name}
                </h2>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  {selectedTemplate.atsScoreNote}
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-surface-container-low p-1 border border-outline-variant/60">
                {(['preview', 'markdown', 'latex'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setCodeFormat(fmt)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold capitalize transition-colors ${
                      codeFormat === fmt
                        ? 'bg-surface text-primary shadow-xs'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            {codeFormat === 'preview' ? (
              <div className="rounded-xl border border-outline-variant bg-surface p-6 sm:p-8 space-y-5 shadow-xs">
                {selectedTemplate.sections.map((sec, idx) => (
                  <div key={idx} className={idx > 0 ? 'pt-3 border-t border-outline-variant/60' : ''}>
                    <h3 className="font-mono text-xs font-bold tracking-wider uppercase text-on-surface mb-2">
                      {sec.heading}
                    </h3>
                    <div className="space-y-1.5">
                      {sec.lines.map((line, lIdx) => (
                        <p key={lIdx} className="text-xs sm:text-sm leading-relaxed text-on-surface-variant">
                          {line}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <pre className="max-h-96 overflow-auto rounded-xl border border-outline-variant bg-surface-subtle p-4 font-mono text-xs leading-relaxed text-on-surface">
                {codeFormat === 'latex'
                  ? selectedTemplate.latexSource
                  : selectedTemplate.markdownSource}
              </pre>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('markdown')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-on-primary hover:opacity-95"
                >
                  {copiedId === `${selectedTemplate.id}-markdown` ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied Markdown!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Markdown</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy('latex')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-4 py-2 text-xs font-semibold text-on-surface hover:bg-wash-lavender"
                >
                  {copiedId === `${selectedTemplate.id}-latex` ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-secondary" />
                      <span>Copied LaTeX!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy LaTeX (.tex)</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadTemplate(selectedTemplate.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-4 py-2 text-xs font-semibold text-on-surface hover:bg-wash-lavender"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download HTML</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintPdf(selectedTemplate.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary hover:bg-primary/15"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print / Save PDF</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('tools', 'ats')}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Test in ATS Resume Analyzer →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SECTION B: PLACEMENT PREPARATION / MOCK INTERVIEW STUDIO */}
      {section === 'interviews' && (
        <div className="space-y-8">
          <ToolOverviewHeader
            title="Start practising by role"
            subtitle="Choose a target engineering track, run a timed question drill, or save the offline preparation guide."
            ctaLabel="Start practising, it's free"
            onCtaClick={() => scrollToEl('prep-studio')}
            steps={[
              {
                title: 'Pick your role',
                description: 'Choose the job role you are preparing for.',
              },
              {
                title: 'Pick a topic',
                description: 'Questions are grouped by topic so you can go one at a time.',
              },
              {
                title: 'Study and download',
                description: 'Read in the browser or download the PDF guide.',
              },
            ]}
            benefits={[
              'Common questions with clear, structured answers',
              'Topics broken down by role',
              'Downloadable guides you can study offline',
              'New material added by the Career Nest team over time',
            ]}
          />

          <div id="prep-studio" className="space-y-6 scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {INTERVIEW_TRACKS.map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => selectTrackAndQuestion(tr.id, 0)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                      trackId === tr.id
                        ? 'bg-secondary text-on-secondary'
                        : 'bg-surface border border-outline-variant text-on-surface-variant hover:bg-wash-mint'
                    }`}
                  >
                    {tr.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handlePrintInterviewPdf}
                  className="btn-aurora-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <Printer className="h-3.5 w-3.5 text-primary" />
                  <span>Print / Save PDF Guide</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadInterviewGuide}
                  className="btn-aurora-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5 text-primary" />
                  <span>Download .txt Guide</span>
                </button>
              </div>
            </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Prompt Selector List */}
            <aside className="lg:col-span-4 space-y-2.5">
              <p className="text-xs text-on-surface-variant px-1">{currentTrack.description}</p>
              {currentTrack.questions.map((q, idx) => {
                const active = idx === questionIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => selectTrackAndQuestion(currentTrack.id, idx)}
                    className={`w-full text-left rounded-xl border p-4 transition-all ${
                      active
                        ? 'border-secondary bg-wash-mint/65 shadow-xs'
                        : 'border-outline-variant bg-surface hover:bg-surface-subtle'
                    }`}
                  >
                    <span className="font-mono text-[11px] font-semibold text-secondary">
                      {q.companyTag} · {q.timeMinutes} min
                    </span>
                    <p className="text-sm font-semibold text-on-surface mt-1 line-clamp-2">
                      {q.prompt}
                    </p>
                  </button>
                );
              })}
            </aside>

            {/* Practice Stage */}
            <div className="lg:col-span-8 glass-panel rounded-2xl border border-outline-variant p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-4">
                <div>
                  <span className="font-mono text-xs font-semibold text-secondary">
                    {currentQuestion.companyTag}
                  </span>
                  <h2 className="font-headline text-xl font-bold text-on-surface mt-1">
                    {currentQuestion.prompt}
                  </h2>
                </div>

                {/* Timer Widget */}
                <div className="flex items-center gap-2 rounded-full border border-outline-variant bg-surface-subtle px-3.5 py-1.5">
                  <span className="font-mono text-sm font-bold text-on-surface tabular-nums">
                    {formattedTime}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
                    className="rounded-full p-1 text-primary hover:bg-wash-lavender"
                  >
                    {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setSecondsLeft(currentQuestion.timeMinutes * 60);
                    }}
                    aria-label="Reset timer"
                    className="rounded-full p-1 text-on-surface-variant hover:bg-surface-container"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant mb-2.5">
                  What Interviewers Look For
                </h3>
                <ul className="space-y-2 text-sm text-on-surface">
                  {currentQuestion.keySignals.map((sig, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-secondary shrink-0 mt-0.5" />
                      <span>{sig}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-on-surface">
                  Your Spoken / Whiteboard Scratchpad ({currentUser ? 'Synced to MongoDB' : 'Auto-saved locally'})
                </label>
                <textarea
                  rows={5}
                  value={notes[currentQuestion.id] || ''}
                  onChange={(e) => handleNoteChange(currentQuestion.id, e.target.value)}
                  placeholder="Jot down edge cases, data structures, or STAR bullet points before speaking..."
                  className="w-full rounded-xl border border-outline-variant bg-surface-subtle p-3.5 text-sm text-on-surface focus:border-secondary focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={loadingFeedback}
                  onClick={handleRequestAiFeedback}
                  className="btn-aurora-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-60"
                >
                  {loadingFeedback ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  <span>{loadingFeedback ? 'Evaluating...' : 'Get AI Interview Feedback'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowOutline((o) => !o)}
                  className="rounded-full border border-outline-variant bg-surface px-4 py-2 text-xs font-semibold text-primary hover:bg-wash-lavender"
                >
                  {showOutline ? 'Hide Sample Outline' : 'Reveal Sample Strong Outline'}
                </button>
              </div>

              {aiFeedback && (
                <div className="rounded-xl border border-primary/25 bg-wash-lavender/50 p-4 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-primary uppercase tracking-wide">
                      {aiFeedback.mode === 'gemini' ? 'Gemini AI Feedback' : 'Rubric Feedback'} ·{' '}
                      {aiFeedback.verdict}
                    </span>
                    <span className="font-mono font-bold text-sm text-on-surface">
                      {aiFeedback.score} / 100
                    </span>
                  </div>
                  <p className="text-on-surface leading-relaxed">{aiFeedback.coachingTip}</p>
                  {aiFeedback.missedSignals.length > 0 && (
                    <div>
                      <span className="font-semibold text-tertiary">Missed signals: </span>
                      <span className="text-on-surface-variant">
                        {aiFeedback.missedSignals.join(' · ')}
                      </span>
                    </div>
                  )}
                  <div className="rounded-lg bg-surface/90 border border-outline-variant p-2.5 text-on-surface-variant">
                    <strong className="text-on-surface">Suggested opening: </strong>
                    {aiFeedback.suggestedOpening}
                  </div>
                </div>
              )}

              {showOutline && (
                <div className="rounded-xl bg-wash-mint/60 border border-secondary/25 p-4 text-sm leading-relaxed text-on-surface">
                  {currentQuestion.sampleOutline}
                </div>
              )}
            </div>
          </div>
          </div>

          <ToolAfterBanner
            stepLabel="After this: step 5 of 5"
            title="Apply for jobs"
            description="Find internships and fresher jobs, then track every application."
            ctaLabel="Find jobs"
            icon="jobs"
            onAction={() => onNavigate('jobs')}
          />
        </div>
      )}
    </div>
  );
};
