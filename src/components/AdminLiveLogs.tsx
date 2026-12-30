import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, Circle, RefreshCw, Terminal } from 'lucide-react';
import { ApiError, api } from '../services/api';

type LogSource = 'app' | 'vercel';
type LogLevel = 'debug' | 'info' | 'warning' | 'error' | 'fatal' | 'trace';

interface AppLog {
  id: string;
  method: string;
  path: string;
  statusCode: number;
  durationMs: number;
  level: 'info' | 'warning' | 'error';
  actorRole: 'student' | 'admin';
  createdAt: string;
}

interface VercelLog {
  rowId?: string;
  timestampInMs?: number;
  level?: LogLevel;
  message?: string;
  source?: string;
  requestMethod?: string;
  requestPath?: string;
  responseStatusCode?: number;
}

type LiveLog =
  | { source: 'app'; id: string; createdAt: string; entry: AppLog }
  | { source: 'vercel'; id: string; createdAt: string; entry: VercelLog };

function parseVercelLine(line: string): VercelLog {
  try {
    return JSON.parse(line) as VercelLog;
  } catch {
    return { level: 'info', message: line };
  }
}

function levelClass(level: string): string {
  if (level === 'error' || level === 'fatal') return 'text-error';
  if (level === 'warning') return 'text-warning';
  return 'text-secondary';
}

function formatTime(date: string | number): string {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? '—' : parsed.toLocaleTimeString();
}

export const AdminLiveLogs: React.FC = () => {
  const [source, setSource] = useState<LogSource>('vercel');
  const [logs, setLogs] = useState<LiveLog[]>([]);
  const [status, setStatus] = useState<'connecting' | 'live' | 'error'>('connecting');
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const currentController = useRef<AbortController | null>(null);

  const appendVercelLogs = useCallback((lines: string[]) => {
    const records = lines
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const entry = parseVercelLine(line);
        const timestamp =
          typeof entry.timestampInMs === 'number'
            ? new Date(entry.timestampInMs).toISOString()
            : new Date().toISOString();
        return {
          source: 'vercel' as const,
          id: entry.rowId || `${timestamp}-${Math.random()}`,
          createdAt: timestamp,
          entry,
        };
      });

    if (records.length) {
      setLogs((previous) => [...previous, ...records].slice(-150));
      setLastUpdated(new Date().toLocaleTimeString());
    }
  }, []);

  useEffect(() => {
    let active = true;
    let reconnectTimer: number | undefined;

    setLogs([]);
    setError('');
    setStatus('connecting');

    if (source === 'app') {
      const loadAppLogs = async () => {
        try {
          const records = await api.admin.logs();
          if (!active) return;
          setLogs(
            records.map((entry) => ({
              source: 'app',
              id: entry.id,
              createdAt: entry.createdAt,
              entry,
            }))
          );
          setStatus('live');
          setError('');
          setLastUpdated(new Date().toLocaleTimeString());
        } catch (err) {
          if (!active) return;
          setStatus('error');
          setError(err instanceof ApiError ? err.message : 'Unable to load application logs.');
        }
      };

      void loadAppLogs();
      const interval = window.setInterval(loadAppLogs, 5000);
      return () => {
        active = false;
        window.clearInterval(interval);
      };
    }

    const connect = async () => {
      const controller = new AbortController();
      let failed = false;
      currentController.current = controller;
      try {
        const response = await fetch('/api/admin/logs?source=vercel', {
          credentials: 'include',
          signal: controller.signal,
        });

        if (!response.ok) {
          const payload = (await response.json().catch(() => ({}))) as { error?: string };
          throw new Error(payload.error || `Vercel logs request failed (${response.status}).`);
        }
        if (!response.body) throw new Error('The Vercel log stream returned no response body.');

        setStatus('live');
        setError('');
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let pending = '';

        try {
          while (active) {
            const { done, value } = await reader.read();
            if (done) break;
            pending += decoder.decode(value, { stream: true });
            const lines = pending.split(/\r?\n/);
            pending = lines.pop() || '';
            appendVercelLogs(lines);
          }
          if (pending.trim()) appendVercelLogs([pending]);
        } finally {
          reader.releaseLock();
        }
      } catch (err) {
        if (active && !controller.signal.aborted) {
          failed = true;
          setStatus('error');
          setError(err instanceof Error ? err.message : 'Vercel log stream failed.');
        }
      } finally {
        if (active) {
          setStatus((current) => (current === 'error' ? 'error' : 'connecting'));
          reconnectTimer = window.setTimeout(connect, failed ? 10000 : 1000);
        }
      }
    };

    void connect();
    return () => {
      active = false;
      currentController.current?.abort();
      if (reconnectTimer !== undefined) window.clearTimeout(reconnectTimer);
    };
  }, [appendVercelLogs, refreshKey, source]);

  return (
    <section className="glass-panel overflow-hidden rounded-2xl border border-outline-variant">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-on-surface text-surface">
            <Terminal className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 className="font-headline text-sm font-bold text-on-surface">Live Logs</h2>
            <p className="text-[11px] text-on-surface-variant">
              {source === 'vercel'
                ? 'Live runtime output from the current Vercel deployment'
                : 'Sanitized API activity recorded in MongoDB · retained for 7 days'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-outline-variant bg-surface-subtle p-0.5">
            {([
              ['vercel', 'Vercel runtime'],
              ['app', 'App activity'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSource(id)}
                aria-pressed={source === id}
                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                  source === id
                    ? 'bg-on-surface text-surface'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-on-surface-variant">
            <Circle
              className={`h-2 w-2 fill-current ${
                status === 'live'
                  ? 'text-emerald-500'
                  : status === 'error'
                  ? 'text-error'
                  : 'text-amber-500'
              }`}
            />
            {status === 'live' ? 'Live' : status === 'error' ? 'Unavailable' : 'Connecting'}
          </span>
          <button
            type="button"
            onClick={() => setRefreshKey((key) => key + 1)}
            aria-label="Reconnect live logs"
            className="rounded-full border border-outline-variant p-2 text-on-surface-variant hover:bg-surface-subtle"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-b border-outline-variant/60 px-4 py-2 text-[10px] text-on-surface-variant sm:px-5">
        <span className="inline-flex items-center gap-1.5">
          <Activity className="h-3 w-3" />
          {error || (source === 'app' ? 'API method, route, status, duration, and account role only.' : 'Connected to Vercel Logs API.')}
        </span>
        <span className="shrink-0">{lastUpdated ? `Updated ${lastUpdated}` : 'Waiting for events'}</span>
      </div>

      <div
        className="max-h-72 min-h-28 overflow-auto bg-slate-950 px-4 py-2 font-mono text-[11px] leading-5 text-slate-200 sm:px-5"
        role="log"
        aria-live="polite"
        aria-label={`${source === 'vercel' ? 'Vercel runtime' : 'Application activity'} logs`}
      >
        {logs.length === 0 ? (
          <p className="py-5 text-center text-slate-400">
            {error ? 'No log entries available.' : 'Waiting for real log events…'}
          </p>
        ) : (
          logs.map((log) => {
            if (log.source === 'app') {
              const entry = log.entry;
              return (
                <div key={log.id} className="grid grid-cols-[auto_auto_1fr_auto] gap-x-3 border-b border-white/5 py-1 last:border-0">
                  <span className="text-slate-500">{formatTime(log.createdAt)}</span>
                  <span className={levelClass(entry.level)}>{entry.statusCode || 'NET'}</span>
                  <span className="min-w-0 break-all text-slate-200">
                    {entry.method} {entry.path}
                    <span className="ml-2 text-slate-500">{entry.actorRole}</span>
                  </span>
                  <span className="text-right text-slate-400">{entry.durationMs} ms</span>
                </div>
              );
            }

            const entry = log.entry;
            return (
              <div key={log.id} className="grid grid-cols-[auto_auto_1fr] gap-x-3 border-b border-white/5 py-1 last:border-0">
                <span className="text-slate-500">{formatTime(log.createdAt)}</span>
                <span className={levelClass(entry.level || 'info')}>
                  {(entry.level || 'info').toUpperCase()}
                </span>
                <span className="min-w-0 break-all text-slate-200">
                  {entry.requestMethod && entry.requestPath
                    ? `${entry.requestMethod} ${entry.requestPath} · `
                    : ''}
                  {entry.responseStatusCode ? `${entry.responseStatusCode} · ` : ''}
                  {entry.message || entry.source || 'Vercel runtime event'}
                </span>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
