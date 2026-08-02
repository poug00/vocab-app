import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Extract a human-readable message from an axios/FastAPI error.
 * FastAPI returns validation errors as `detail: [{ msg, loc, ... }]`, which
 * naively rendered shows "[object Object]" — handle that shape explicitly.
 */
export function getApiErrorMessage(error: unknown, fallback = 'Ein Fehler ist aufgetreten'): string {
  const detail = (error as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;

  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    const first = detail[0] as { msg?: string } | undefined;
    if (first?.msg) return first.msg;
  }
  return fallback;
}
