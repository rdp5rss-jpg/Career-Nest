import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sendError } from './response.ts';

interface RateBucket {
  count: number;
  resetAt: number;
}

const globalStore = globalThis as typeof globalThis & {
  __careerNestRateLimits?: Map<string, RateBucket>;
};

const buckets = (globalStore.__careerNestRateLimits ??= new Map<string, RateBucket>());

export function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded[0]) {
    return forwarded[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function applyRateLimit(
  req: VercelRequest,
  res: VercelResponse,
  keyPrefix: string,
  maxRequests = 20,
  windowMs = 15 * 60 * 1000
): boolean {
  const now = Date.now();
  const key = `${keyPrefix}:${getClientIp(req)}`;
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(maxRequests - 1));
    return true;
  }

  if (existing.count >= maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    res.setHeader('Retry-After', String(retryAfterSec));
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', '0');
    sendError(
      res,
      429,
      `Too many requests. Please wait ${retryAfterSec} seconds and try again.`,
      'RATE_LIMITED'
    );
    return false;
  }

  existing.count += 1;
  res.setHeader('X-RateLimit-Limit', String(maxRequests));
  res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequests - existing.count)));
  return true;
}
