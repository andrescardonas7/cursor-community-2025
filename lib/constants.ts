/**
 * Shared constants used across the application.
 * Centralizing these prevents duplication and ensures consistency.
 */

export const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export type Month = (typeof MONTHS)[number];

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;

export type Weekday = (typeof WEEKDAYS)[number];

export const DAYS_IN_YEAR = 365;

/**
 * Color palette for event types.
 * Used in charts and visualizations.
 */
export const EVENT_TYPE_COLORS: Record<string, string> = {
  Meetup: '#EDECEC',
  Workshop: '#00d4ff',
  Cafe: '#a855f7',
  Hackathon: '#ec4899',
  Hack: '#f97316',
  Webinar: '#22c55e',
  Livestream: '#22c55e',
  Community: '#22c55e',
  'Live Competition': '#f97316',
} as const;
