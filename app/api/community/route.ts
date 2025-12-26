import fs from 'node:fs/promises';
import path from 'node:path';

import { NextResponse } from 'next/server';

import type {
  ApiStats,
  CommunityApiResponse,
  DayBucket,
  TimelineEvent,
} from '@/lib/communityApiTypes';

export const runtime = 'nodejs';

const DAYS_IN_YEAR = 365;
const MS_PER_DAY = 86_400_000;

type CsvRow = Readonly<{
  id: string;
  amountEvent: number;
  date: string; // d/m/yyyy
  event: string;
  hours: number;
  topics: string;
  platform: string;
  city: string;
  country: string;
  registered: number;
}>;

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

function parseDmyToDateUtc(dmy: string): Date | null {
  const parts = dmy.trim().split('/');
  if (parts.length !== 3) return null;
  const day = Number(parts[0]);
  const month = Number(parts[1]);
  const year = Number(parts[2]);
  if (!Number.isFinite(day) || !Number.isFinite(month) || !Number.isFinite(year)) return null;
  // Use UTC to avoid TZ shifts
  return new Date(Date.UTC(year, month - 1, day));
}

function dayOfYearUtc(dateUtc: Date): number {
  const year = dateUtc.getUTCFullYear();
  const start = new Date(Date.UTC(year, 0, 1));
  const diff = dateUtc.getTime() - start.getTime();
  return Math.floor(diff / MS_PER_DAY) + 1;
}

function formatIso(dateUtc: Date): string {
  const y = dateUtc.getUTCFullYear();
  const m = String(dateUtc.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dateUtc.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateLabel(dateUtc: Date): string {
  const m = MONTH_SHORT[dateUtc.getUTCMonth()];
  const d = dateUtc.getUTCDate();
  return `${m} ${d}`;
}

function parseCsv(content: string): CsvRow[] {
  const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  // Header is: ID;AMOUNT_EVENT;DATE;EVENT;HOURS;TOPICS;PLATFORM;CITY;COUNTRY;REGISTERED
  return lines.slice(1).map((line) => {
    const cols = line.split('\t');
    const [
      id,
      amountEvent,
      date,
      event,
      hours,
      topics,
      platform,
      city,
      country,
      registered,
    ] = cols;

    return {
      id: (id ?? '').trim(),
      amountEvent: Number(amountEvent ?? 0),
      date: (date ?? '').trim(),
      event: (event ?? '').trim(),
      hours: Number(hours ?? 0),
      topics: (topics ?? '').trim(),
      platform: (platform ?? '').trim(),
      city: (city ?? '').trim(),
      country: (country ?? '').trim(),
      registered: Number(registered ?? 0),
    } as const satisfies CsvRow;
  });
}

function buildResponse(rows: CsvRow[]): CommunityApiResponse {
  const nonVirtualCountries = new Set<string>();
  const nonVirtualCities = new Set<string>();

  let totalRegistered = 0;
  let totalHours = 0;
  let inPersonEvents = 0;
  let virtualEvents = 0;

  const buckets: DayBucket[] = Array.from({ length: DAYS_IN_YEAR }, (_, i) => ({
    dayOfYear: i + 1,
    events: 0,
    registered: 0,
  }));

  const timelineEvents: TimelineEvent[] = [];

  for (const row of rows) {
    totalRegistered += row.registered;
    totalHours += row.hours;

    if (row.platform.toLowerCase() === 'virtual') virtualEvents += 1;
    else inPersonEvents += 1;

    if (row.country.toLowerCase() !== 'virtual') nonVirtualCountries.add(row.country);
    if (row.city.toLowerCase() !== 'virtual') nonVirtualCities.add(row.city);

    const dateUtc = parseDmyToDateUtc(row.date);
    if (!dateUtc) continue;

    const doy = dayOfYearUtc(dateUtc);
    if (doy >= 1 && doy <= DAYS_IN_YEAR) {
      buckets[doy - 1].events += 1;
      buckets[doy - 1].registered += row.registered;
    }

    timelineEvents.push({
      id: row.id,
      dateIso: formatIso(dateUtc),
      dateLabel: formatDateLabel(dateUtc),
      eventType: row.event,
      title: `${row.event} — ${row.city}`,
      description: `${row.country} • ${row.registered.toLocaleString()} registered • ${row.hours}h`,
      dayOfYear: doy,
      registered: row.registered,
      hours: row.hours,
      city: row.city,
      country: row.country,
      platform: row.platform,
    });
  }

  timelineEvents.sort((a, b) => {
    if (a.dayOfYear !== b.dayOfYear) return a.dayOfYear - b.dayOfYear;
    return a.title.localeCompare(b.title);
  });

  const stats: ApiStats = {
    totalEvents: rows.length,
    totalRegistered,
    uniqueCountries: nonVirtualCountries.size,
    uniqueCities: nonVirtualCities.size,
    totalHours,
    inPersonEvents,
    virtualEvents,
  };

  return { stats, timelineEvents, dayBuckets: buckets };
}

export async function GET() {
  try {
    const csvPath = path.join(process.cwd(), 'datos', 'v02_ANALISIS_CURSOR.csv');
    const content = await fs.readFile(csvPath, 'utf8');
    const rows = parseCsv(content);
    const payload = buildResponse(rows);
    return NextResponse.json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: 'Failed to load community data', message },
      { status: 500 }
    );
  }
}

