import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Clamps a value between a minimum and maximum.
 * @param min - Minimum allowed value
 * @param value - Value to clamp
 * @param max - Maximum allowed value
 * @returns The clamped value
 */
export function clamp(min: number, value: number, max: number): number {
  return Math.max(min, Math.min(value, max));
}

/**
 * Generates a deterministic hash from a string.
 * Useful for seeding random-like behavior.
 * @param s - Input string
 * @returns A positive integer hash
 */
export function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i += 1) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function formatNumber(num: number): string {
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}k`.replace('.0k', 'k');
  }
  return num.toString();
}

export function formatNumberWithCommas(num: number): string {
  return num.toLocaleString('en-US');
}
