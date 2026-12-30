import type { VercelRequest, VercelResponse } from '@vercel/node';
import { AdminLogModel } from '../../models/AdminLog.ts';
import { applyRateLimit } from '../../lib/rateLimit.ts';
import {
  getQueryString,
  methodNotAllowed,
  parseBody,
  sendError,
  sendSuccess,
} from '../../lib/response.ts';
import { authenticateRequest } from '../../middleware/authenticate.ts';
import { authorizeAdmin } from '../../middleware/authorizeAdmin.ts';

const MAX_LOGS = 150;
const LOG_STREAM_MS = 45000;
const ALLOWED_METHODS = ['GET', 'POST'];

function normalizePath(path: string): string {
  return path
    .split('/')
    .map((segment) =>
      /^[a-f\d]{24}$/i.test(segment) || segment.length > 40 ? ':id' : segment
    )
    .join('/');
}

function getLogLevel(statusCode: number): 'info' | 'warning' | 'error' {
  if (statusCode === 0 || statusCode >= 500) return 'error';
  if (statusCode >= 400) return 'warning';
  return 'info';
}

async function recordActivity(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (!applyRateLimit(req, res, 'activity-log', 120, 60 * 1000)) return;

  const user = await authenticateRequest(req, res, { required: false });
  if (!user) {
    sendSuccess(res, { recorded: false }, 202);
    return;
  }

  const body = parseBody(req);
  const method = typeof body.method === 'string' ? body.method.toUpperCase() : '';
  const path = typeof body.path === 'string' ? body.path : '';
  const statusCode = Number(body.statusCode);
  const durationMs = Number(body.durationMs);

  if (
    !['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(method) ||
    !/^\/api\/[a-z0-9/_:-]{1,175}$/i.test(path) ||
    !Number.isInteger(statusCode) ||
    statusCode < 0 ||
    statusCode > 599 ||
    !Number.isFinite(durationMs) ||
    durationMs < 0 ||
    durationMs > 300000
  ) {
    sendError(res, 400, 'Invalid API activity log entry.', 'VALIDATION_ERROR');
    return;
  }

  await AdminLogModel.create({
    method,
    path: normalizePath(path),
    statusCode,
    durationMs: Math.round(durationMs),
    level: getLogLevel(statusCode),
    actorRole: user.role,
  });
  sendSuccess(res, { recorded: true }, 202);
}

async function streamVercelLogs(req: VercelRequest, res: VercelResponse): Promise<void> {
  const token = process.env.VERCEL_ACCESS_TOKEN;
  const projectId = process.env.VERCEL_PROJECT_ID;
  const deploymentId = process.env.VERCEL_DEPLOYMENT_ID;

  if (!token || !projectId || !deploymentId) {
    sendError(
      res,
      503,
      'Vercel logs are not configured. Set VERCEL_ACCESS_TOKEN and enable Vercel system environment variables for the project.',
      'VERCEL_LOGS_NOT_CONFIGURED'
    );
    return;
  }

  if (!applyRateLimit(req, res, 'vercel-log-stream', 30, 60 * 1000)) return;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), LOG_STREAM_MS);
  const teamId = process.env.VERCEL_TEAM_ID;
  const endpoint = new URL(
    `https://api.vercel.com/v1/projects/${encodeURIComponent(projectId)}/deployments/${encodeURIComponent(deploymentId)}/runtime-logs`
  );
  if (teamId) endpoint.searchParams.set('teamId', teamId);

  const closeStream = () => controller.abort();
  res.on('close', closeStream);

  try {
    const upstream = await fetch(endpoint, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/stream+json',
      },
      signal: controller.signal,
    });

    if (!upstream.ok || !upstream.body) {
      sendError(
        res,
        502,
        `Could not read Vercel runtime logs (Vercel API HTTP ${upstream.status}). Check the token permissions and project access.`,
        'VERCEL_LOGS_UNAVAILABLE'
      );
      return;
    }

    res.status(200);
    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, no-transform');
    res.setHeader('X-Accel-Buffering', 'no');

    const reader = upstream.body.getReader();
    try {
      while (!controller.signal.aborted) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!res.write(value)) {
          await new Promise<void>((resolve) => {
            const finish = () => {
              res.off('drain', finish);
              res.off('close', finish);
              resolve();
            };
            res.once('drain', finish);
            res.once('close', finish);
          });
        }
      }
    } finally {
      reader.releaseLock();
    }
  } catch (err) {
    if (!controller.signal.aborted) {
      console.error('[vercel-log-stream] Unable to stream Vercel runtime logs.', err);
      if (!res.headersSent) {
        sendError(res, 502, 'Vercel runtime log stream failed.', 'VERCEL_LOGS_UNAVAILABLE');
        return;
      }
    }
  } finally {
    clearTimeout(timeout);
    res.off('close', closeStream);
    if (!res.writableEnded) res.end();
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'POST') {
    await recordActivity(req, res);
    return;
  }

  if (req.method !== 'GET') {
    methodNotAllowed(res, ALLOWED_METHODS);
    return;
  }

  const admin = await authorizeAdmin(req, res);
  if (!admin) return;

  const source = getQueryString(req, 'source') || 'app';
  if (source === 'vercel') {
    await streamVercelLogs(req, res);
    return;
  }

  if (source !== 'app') {
    sendError(res, 400, 'Log source must be "app" or "vercel".', 'VALIDATION_ERROR');
    return;
  }

  const logs = await AdminLogModel.find()
    .sort({ createdAt: -1 })
    .limit(MAX_LOGS)
    .lean();

  sendSuccess(
    res,
    logs.map((log) => ({
      id: String(log._id),
      method: log.method,
      path: log.path,
      statusCode: log.statusCode,
      durationMs: log.durationMs,
      level: log.level,
      actorRole: log.actorRole,
      createdAt: log.createdAt,
    }))
  );
}
