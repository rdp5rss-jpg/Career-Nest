import mongoose from 'mongoose';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: unknown): value is string {
  return typeof value === 'string' && EMAIL_REGEX.test(value.trim()) && value.trim().length <= 254;
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function isStrongPassword(value: unknown): value is string {
  return typeof value === 'string' && value.length >= 8 && value.length <= 128;
}

export function sanitizeString(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function sanitizeStringArray(value: unknown, maxItems = 20, maxItemLen = 60): string[] {
  if (!Array.isArray(value)) return [];
  const cleaned = value
    .map((item) => sanitizeString(item, maxItemLen))
    .filter(Boolean);
  return [...new Set(cleaned)].slice(0, maxItems);
}

export function isValidObjectId(id: unknown): id is string {
  return typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);
}

export function isValidHttpUrl(value: unknown): boolean {
  if (typeof value !== 'string' || !value.trim()) return true; // optional URLs
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}
