import React, { useCallback, useEffect, useState } from 'react';
import { Activity, Circle, RefreshCw } from 'lucide-react';
import { ApiError, api } from '../services/api';

type ActivityLog = Awaited<ReturnType<typeof api.student.getActivityLogs>>['logs'][number];

function formatTime(date: string): string {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? '—' : parsed.toLocaleTimeString();
}

export const StudentActivityLogs: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const result = await api.student.getActivityLogs();
      setLogs(result.logs);
      setError('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load your activity logs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const result = await api.student.getActivityLogs();
        if (active) {
          setLogs(result.logs);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(err instanceof ApiError ? err.message : 'Could not load your activity logs.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    const intervalId = window.setInterval(load, 10000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <Activity className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Your Recent Activity</h2>
            <p className="text-[11px] text-slate-500">
              Only your API activity · updated every 10 seconds
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void refresh()}
          disabled={loading}
          aria-label="Refresh your activity logs"
          className="rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div
        className="max-h-56 overflow-auto px-4 py-2 sm:px-5"
        role="log"
        aria-live="polite"
        aria-label="Your recent API activity"
      >
        {error ? (
          <p className="py-3 text-xs text-red-600">{error}</p>
        ) : logs.length === 0 ? (
          <p className="py-3 text-xs text-slate-500">
            {loading ? 'Loading your recent activity…' : 'Your activity will appear here as you use Career Nest.'}
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {logs.map((log) => (
              <div
                key={log.id}
                className="grid grid-cols-[auto_auto_1fr_auto] items-center gap-x-3 py-2 text-[11px] font-mono"
              >
                <span className="text-slate-400">{formatTime(log.createdAt)}</span>
                <span
                  className={
                    log.level === 'error'
                      ? 'text-red-600'
                      : log.level === 'warning'
                        ? 'text-amber-600'
                        : 'text-emerald-700'
                  }
                >
                  {log.statusCode || 'NET'}
                </span>
                <span className="min-w-0 break-all text-slate-700">
                  {log.method} {log.path}
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Circle className="h-1.5 w-1.5 fill-current" />
                  {log.durationMs} ms
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
