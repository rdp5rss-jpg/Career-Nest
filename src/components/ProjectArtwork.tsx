import React from 'react';
import type { StudentProject } from '../types';

export const ProjectArtwork: React.FC<{
  variant: StudentProject['artworkVariant'];
  title: string;
  domain?: string;
  stack?: string[];
  difficulty?: string;
  buildTime?: string;
}> = ({ variant, title, domain, stack = [], difficulty, buildTime }) => {
  switch (variant) {
    case 'dynamic':
      return (
        <div
          aria-label={`${title} project preview`}
          className="relative h-44 w-full overflow-hidden rounded-lg bg-gradient-to-br from-wash-lavender via-surface to-wash-mint border border-outline-variant/60 p-4 flex flex-col justify-between select-none"
        >
          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-primary">
            <span className="truncate uppercase">{domain || 'STUDENT BUILD'}</span>
            {difficulty && <span className="shrink-0 text-secondary">{difficulty}</span>}
          </div>
          <div className="my-auto rounded-md bg-surface/95 border border-outline-variant/70 p-3 shadow-xs space-y-2">
            <div className="text-xs font-semibold text-on-surface line-clamp-1">{title}</div>
            <div className="flex flex-wrap gap-1.5">
              {(stack.length > 0 ? stack.slice(0, 4) : ['Full Stack', 'Web']).map((tech) => (
                <span
                  key={tech}
                  className="rounded-md bg-surface-subtle border border-outline-variant/70 px-2 py-0.5 font-mono text-[10px] text-on-surface-variant"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
            <span>{buildTime || '2–3 weeks'}</span>
            <span>{stack.length > 0 ? `${stack.length} TECHS` : 'COMMUNITY BUILD'}</span>
          </div>
        </div>
      );
    case 'pulsecheck':
      return (
        <div
          aria-label={`${title} architectural preview`}
          className="relative h-44 w-full overflow-hidden rounded-lg bg-gradient-to-br from-wash-mint via-surface to-wash-sky border border-outline-variant/60 p-4 flex flex-col justify-between select-none"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-secondary">
            <span>TRIAGE QUEUE · LIVE</span>
            <span>3 LANGS</span>
          </div>
          <div className="space-y-2 my-auto">
            <div className="flex items-center justify-between rounded-md bg-surface/95 border border-outline-variant/70 px-3 py-2 shadow-xs">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-tertiary" />
                <span className="text-xs font-medium text-on-surface">High Fever + Migraine</span>
              </div>
              <span className="font-mono text-[11px] text-tertiary">Slot 10:15 AM</span>
            </div>
            <div className="flex items-center justify-between rounded-md bg-surface/85 border border-outline-variant/60 px-3 py-2">
              <div className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-secondary" />
                <span className="text-xs font-medium text-on-surface-variant">Sprained Ankle Intake</span>
              </div>
              <span className="font-mono text-[11px] text-secondary">Dr. Verma · Room 2</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
            <span>EN / HI / MR</span>
            <span>62% FASTER INTAKE</span>
          </div>
        </div>
      );

    case 'splitflow':
      return (
        <div
          aria-label={`${title} architectural preview`}
          className="relative h-44 w-full overflow-hidden rounded-lg bg-gradient-to-br from-wash-lavender via-surface to-wash-mint border border-outline-variant/60 p-4 flex flex-col justify-between select-none"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-primary">
            <span>WING-B LEDGER</span>
            <span>MIN FLOW GRAPH</span>
          </div>
          <div className="grid grid-cols-3 gap-2 my-auto">
            <div className="rounded-md bg-surface/95 border border-outline-variant/70 p-2.5">
              <span className="block text-[10px] font-mono text-on-surface-variant">MESS SHARE</span>
              <span className="mt-1 block font-mono text-sm font-semibold text-on-surface tabular-nums">₹3,420</span>
            </div>
            <div className="rounded-md bg-surface/95 border border-outline-variant/70 p-2.5">
              <span className="block text-[10px] font-mono text-on-surface-variant">WI-FI + ELEC</span>
              <span className="mt-1 block font-mono text-sm font-semibold text-on-surface tabular-nums">₹890</span>
            </div>
            <div className="rounded-md bg-primary-container/50 border border-primary/20 p-2.5">
              <span className="block text-[10px] font-mono text-primary">NET SETTLE</span>
              <span className="mt-1 block font-mono text-sm font-semibold text-primary tabular-nums">1 Txn</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
            <span>18 DEBTS → 4 UPI LINKS</span>
            <span>-74% TRANSFERS</span>
          </div>
        </div>
      );

    case 'studyorbit':
      return (
        <div
          aria-label={`${title} architectural preview`}
          className="relative h-44 w-full overflow-hidden rounded-lg bg-gradient-to-br from-wash-sky via-surface to-wash-lavender border border-outline-variant/60 p-4 flex flex-col justify-between select-none"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-primary">
            <span>CS301 · OPERATING SYSTEMS</span>
            <span>FTS 38MS</span>
          </div>
          <div className="space-y-2 my-auto">
            <div className="rounded-md bg-surface/95 border border-outline-variant/70 px-3 py-2 flex items-center justify-between">
              <span className="text-xs font-medium text-on-surface">Unit 3: Deadlocks & Bankers Algo</span>
              <span className="font-mono text-[11px] text-secondary">▲ 94</span>
            </div>
            <div className="rounded-md bg-surface/85 border border-outline-variant/60 px-3 py-2 flex items-center justify-between">
              <span className="text-xs font-medium text-on-surface-variant">2024 Endsem PYQ + Solutions</span>
              <span className="font-mono text-[11px] text-primary">▲ 128</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
            <span>46 COURSES INDEXED</span>
            <span>KATEX + LABS</span>
          </div>
        </div>
      );

    case 'vectorvault':
      return (
        <div
          aria-label={`${title} architectural preview`}
          className="relative h-44 w-full overflow-hidden rounded-lg bg-gradient-to-br from-wash-lavender via-wash-sky to-surface border border-outline-variant/60 p-4 flex flex-col justify-between select-none"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-primary">
            <span>HYBRID RRF PIPELINE</span>
            <span>RECALL@10 +23%</span>
          </div>
          <div className="flex items-center justify-between gap-2 my-auto">
            <div className="flex-1 rounded-md bg-surface/95 border border-outline-variant/70 p-2.5 text-center">
              <span className="block text-[10px] font-mono text-on-surface-variant">BM25 SPARSE</span>
              <span className="mt-0.5 block text-xs font-semibold text-on-surface">Exact Terms</span>
            </div>
            <span className="font-mono text-xs text-primary">+</span>
            <div className="flex-1 rounded-md bg-surface/95 border border-outline-variant/70 p-2.5 text-center">
              <span className="block text-[10px] font-mono text-on-surface-variant">QDRANT DENSE</span>
              <span className="mt-0.5 block text-xs font-semibold text-on-surface">Semantics</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
            <span>1,200 THESIS PDFS</span>
            <span>PAGE CITATION</span>
          </div>
        </div>
      );

    case 'gridsense':
      return (
        <div
          aria-label={`${title} architectural preview`}
          className="relative h-44 w-full overflow-hidden rounded-lg bg-gradient-to-br from-wash-mint via-surface to-wash-sky border border-outline-variant/60 p-4 flex flex-col justify-between select-none"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-secondary">
            <span>TIMESCALEDB STREAM</span>
            <span>12K EVT/S</span>
          </div>
          <div className="flex items-end gap-1.5 h-16 my-auto px-1">
            {[38, 45, 52, 48, 86, 92, 64, 42, 39, 44, 78, 41].map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}%` }}
                className={`flex-1 rounded-t-xs ${
                  h > 80 ? 'bg-tertiary/75' : 'bg-secondary/65'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
            <span>BLOCK-C OVERNIGHT DRIFT</span>
            <span>-18.5% WASTE</span>
          </div>
        </div>
      );

    case 'querylens':
      return (
        <div
          aria-label={`${title} architectural preview`}
          className="relative h-44 w-full overflow-hidden rounded-lg bg-gradient-to-br from-wash-sky via-surface to-wash-lavender border border-outline-variant/60 p-4 flex flex-col justify-between select-none"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-primary">
            <span>PG EXPLAIN TREE</span>
            <span>PARSE &lt;8MS</span>
          </div>
          <div className="space-y-2 my-auto font-mono text-xs">
            <div className="rounded-md bg-surface/95 border border-outline-variant/70 px-3 py-1.5 flex justify-between">
              <span className="text-on-surface">Hash Join (orders ↔ users)</span>
              <span className="text-secondary">14.2 ms</span>
            </div>
            <div className="rounded-md bg-tertiary-container/40 border border-tertiary/25 px-3 py-1.5 flex justify-between">
              <span className="text-tertiary">Seq Scan (invoices) · 92k rows</span>
              <span className="text-tertiary">Add Index</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
            <span>14 HEURISTIC CHECKS</span>
            <span>ZERO BACKEND</span>
          </div>
        </div>
      );

    case 'mockmesh':
      return (
        <div
          aria-label={`${title} architectural preview`}
          className="relative h-44 w-full overflow-hidden rounded-lg bg-gradient-to-br from-wash-rose via-surface to-wash-lavender border border-outline-variant/60 p-4 flex flex-col justify-between select-none"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-tertiary">
            <span>OPENAPI 3.1 SANDBOX</span>
            <span>45S SETUP</span>
          </div>
          <div className="space-y-2 my-auto font-mono text-xs">
            <div className="rounded-md bg-surface/95 border border-outline-variant/70 px-3 py-1.5 flex justify-between">
              <span className="text-on-surface">GET /v1/students?limit=20</span>
              <span className="text-secondary">200 · 180ms</span>
            </div>
            <div className="rounded-md bg-surface/85 border border-outline-variant/60 px-3 py-1.5 flex justify-between">
              <span className="text-on-surface-variant">POST /v1/checkout (Fault)</span>
              <span className="text-tertiary">503 · 10%</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
            <span>LATENCY JITTER SLIDER</span>
            <span>60+ TEAMS</span>
          </div>
        </div>
      );

    case 'hostelpass':
      return (
        <div
          aria-label={`${title} architectural preview`}
          className="relative h-44 w-full overflow-hidden rounded-lg bg-gradient-to-br from-wash-mint via-surface to-wash-lavender border border-outline-variant/60 p-4 flex flex-col justify-between select-none"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-secondary">
            <span>HMAC-SHA256 OUTPASS</span>
            <span>SCAN 1.8S</span>
          </div>
          <div className="flex items-center gap-3 my-auto rounded-md bg-surface/95 border border-outline-variant/70 p-3">
            <div className="grid grid-cols-3 gap-1 h-10 w-10 p-1.5 rounded-sm bg-on-surface text-surface shrink-0">
              <span className="bg-surface rounded-[1px]" />
              <span className="bg-surface/30 rounded-[1px]" />
              <span className="bg-surface rounded-[1px]" />
              <span className="bg-surface/30 rounded-[1px]" />
              <span className="bg-surface rounded-[1px]" />
              <span className="bg-surface/30 rounded-[1px]" />
              <span className="bg-surface rounded-[1px]" />
              <span className="bg-surface rounded-[1px]" />
              <span className="bg-surface/30 rounded-[1px]" />
            </div>
            <div className="min-w-0">
              <span className="block text-xs font-semibold text-on-surface truncate">Weekend Gate Pass #4092</span>
              <span className="block text-[11px] font-mono text-secondary">Warden Approved · Offline OK</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
            <span>COURIER DESK QUEUE</span>
            <span>ZERO PAPER</span>
          </div>
        </div>
      );

    case 'traceguard':
    default:
      return (
        <div
          aria-label={`${title} architectural preview`}
          className="relative h-44 w-full overflow-hidden rounded-lg bg-gradient-to-br from-wash-rose via-surface to-wash-sky border border-outline-variant/60 p-4 flex flex-col justify-between select-none"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-tertiary">
            <span>MULE RING DETECTOR</span>
            <span>PR-AUC 0.91</span>
          </div>
          <svg viewBox="0 0 260 80" className="w-full h-16 my-auto" aria-hidden="true">
            <line x1="36" y1="40" x2="108" y2="18" stroke="#920028" strokeOpacity="0.4" strokeWidth="1.5" />
            <line x1="36" y1="40" x2="108" y2="62" stroke="#920028" strokeOpacity="0.4" strokeWidth="1.5" />
            <line x1="108" y1="18" x2="184" y2="40" stroke="#3730A3" strokeOpacity="0.45" strokeWidth="1.5" />
            <line x1="108" y1="62" x2="184" y2="40" stroke="#3730A3" strokeOpacity="0.45" strokeWidth="1.5" />
            <line x1="184" y1="40" x2="232" y2="40" stroke="#006A61" strokeOpacity="0.45" strokeWidth="1.5" />
            <circle cx="36" cy="40" r="8" fill="#FFE8EC" stroke="#920028" strokeWidth="1.8" />
            <circle cx="108" cy="18" r="7" fill="#FFFFFF" stroke="#920028" strokeWidth="1.5" />
            <circle cx="108" cy="62" r="7" fill="#FFFFFF" stroke="#920028" strokeWidth="1.5" />
            <circle cx="184" cy="40" r="8" fill="#E2DFFF" stroke="#3730A3" strokeWidth="1.8" />
            <circle cx="232" cy="40" r="7" fill="#D2F7F1" stroke="#006A61" strokeWidth="1.5" />
          </svg>
          <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
            <span>3-HOP VELOCITY CHECK</span>
            <span>65MS SLA</span>
          </div>
        </div>
      );
  }
};
