import type { VercelRequest, VercelResponse } from '@vercel/node';

export interface ApiSuccess<T = unknown> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiFailure {
  success: false;
  error: string;
  code?: string;
}

export function sendSuccess<T>(
  res: VercelResponse,
  data: T,
  status = 200,
  message?: string
): void {
  const payload: ApiSuccess<T> = { success: true, data };
  if (message) payload.message = message;
  res.status(status).json(payload);
}

export function sendError(
  res: VercelResponse,
  status: number,
  error: string,
  code?: string
): void {
  const payload: ApiFailure = { success: false, error };
  if (code) payload.code = code;
  res.status(status).json(payload);
}

export function getQueryString(req: VercelRequest, key: string): string {
  const val = req.query?.[key];
  if (Array.isArray(val)) return val[0] ?? '';
  return typeof val === 'string' ? val : '';
}

export function methodNotAllowed(res: VercelResponse, allowed: string[]): void {
  res.setHeader('Allow', allowed.join(', '));
  sendError(res, 405, `Method not allowed. Expected: ${allowed.join(', ')}`, 'METHOD_NOT_ALLOWED');
}

export function parseBody<T extends Record<string, unknown>>(req: VercelRequest): T {
  if (!req.body) return {} as T;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as T;
    } catch {
      return {} as T;
    }
  }
  return req.body as T;
}
