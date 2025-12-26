'use client';

import { motion } from 'framer-motion';
import { Pause, Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import type { TimelineEvent } from '@/lib/communityApiTypes';

const DAYS_IN_YEAR = 365;

export type BumpMetric = 'events' | 'registered';

const TYPE_COLORS: Record<string, string> = {
  Meetup: '#EDECEC',
  Workshop: '#00d4ff',
  Cafe: '#a855f7',
  Hackathon: '#ec4899',
  Hack: '#f97316',
  Webinar: '#22c55e',
  Livestream: '#22c55e',
  Community: '#22c55e',
  'Live Competition': '#f97316',
  Other: '#9ca3af',
};

function clamp(min: number, value: number, max: number) {
  return Math.max(min, Math.min(value, max));
}

function normalizeEventType(raw: string): string {
  const s = (raw ?? '').trim();
  if (!s) return 'Other';
  const key = s.toLowerCase();
  const map: Record<string, string> = {
    meetup: 'Meetup',
    workshop: 'Workshop',
    cafe: 'Cafe',
    'hack night': 'Hack',
    hack: 'Hack',
    hackathon: 'Hackathon',
    webinar: 'Webinar',
    livestream: 'Livestream',
    community: 'Community',
    'live competition': 'Live Competition',
  };
  return map[key] ?? (s[0]?.toUpperCase() ?? '') + s.slice(1);
}

function parseIsoDateUtc(iso: string): Date | null {
  // YYYY-MM-DD
  if (!iso || iso.length < 10) return null;
  const y = Number(iso.slice(0, 4));
  const m = Number(iso.slice(5, 7));
  const d = Number(iso.slice(8, 10));
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return null;
  return new Date(Date.UTC(y, m - 1, d));
}

function startOfWeekMondayUtc(dateUtc: Date): Date {
  // Monday=1..Sunday=7. JS getUTCDay(): Sunday=0..Saturday=6
  const day = dateUtc.getUTCDay();
  const diffToMonday = (day + 6) % 7; // Monday ->0, Sunday->6
  const t = dateUtc.getTime() - diffToMonday * 86_400_000;
  const d = new Date(t);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function formatWeekLabel(dateUtc: Date): string {
  const month = dateUtc.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  const day = dateUtc.getUTCDate();
  return `Week of ${month} ${day}`;
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export interface EventTypeBumpChartProps {
  events: TimelineEvent[];
  metric?: BumpMetric;
  topN?: number;
  inView?: boolean;
}

type Frame = {
  weekIso: string; // YYYY-MM-DD (monday)
  weekLabel: string;
  // type -> value
  values: Record<string, number>;
};

export function EventTypeBumpChart({
  events,
  metric = 'events',
  topN = 6,
  inView = true,
}: EventTypeBumpChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [w, setW] = useState(0);
  const [h, setH] = useState(0);

  const [isPlaying, setIsPlaying] = useState(true);
  const [frameIdx, setFrameIdx] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const e = entries[0];
      if (!e) return;
      setW(e.contentRect.width);
      setH(e.contentRect.height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const frames: Frame[] = useMemo(() => {
    const map = new Map<string, Frame>();
    for (const e of events) {
      const d = parseIsoDateUtc(e.dateIso);
      if (!d) continue;
      const weekStart = startOfWeekMondayUtc(d);
      const iso = `${weekStart.getUTCFullYear()}-${String(weekStart.getUTCMonth() + 1).padStart(2, '0')}-${String(weekStart.getUTCDate()).padStart(2, '0')}`;
      const type = normalizeEventType(e.eventType);
      const value = metric === 'registered' ? (e.registered ?? 0) : 1;
      const frame = map.get(iso) ?? {
        weekIso: iso,
        weekLabel: formatWeekLabel(weekStart),
        values: {},
      };
      frame.values[type] = (frame.values[type] ?? 0) + value;
      map.set(iso, frame);
    }
    return Array.from(map.values()).sort((a, b) => a.weekIso.localeCompare(b.weekIso));
  }, [events, metric]);

  useEffect(() => {
    // keep index in bounds when frames change
    if (frames.length === 0) return;
    setFrameIdx((i) => clamp(0, i, frames.length - 1));
  }, [frames.length]);

  const typesTop: string[] = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const f of frames) {
      for (const [t, v] of Object.entries(f.values)) totals[t] = (totals[t] ?? 0) + v;
    }
    return Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, topN)
      .map(([t]) => t);
  }, [frames, topN]);

  const current = frames[frameIdx] ?? null;
  const currentRanks: Record<string, number> = useMemo(() => {
    if (!current) return {};
    const entries = typesTop.map((t) => [t, current.values[t] ?? 0] as const);
    entries.sort((a, b) => b[1] - a[1]);
    const out: Record<string, number> = {};
    entries.forEach(([t], idx) => (out[t] = idx));
    return out;
  }, [current, typesTop]);

  // Layout
  const padL = 22;
  const padR = 18;
  const padT = 48;
  const padB = 28;

  const usableW = Math.max(1, w - padL - padR);
  const usableH = Math.max(1, h - padT - padB);
  const rowGap = usableH / Math.max(1, topN);

  const markerX = useMemo(() => {
    // Use time-based X, like original. If no frames measured, fall back to mid.
    if (!current) return padL + usableW * 0.5;
    // Prefer dayOfYear of first event in week if present; else distribute by frame index.
    const doyGuess = (() => {
      // Try approximate day-of-year from weekIso.
      const d = parseIsoDateUtc(current.weekIso);
      if (!d) return null;
      const startYear = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
      const diff = Math.floor((d.getTime() - startYear.getTime()) / 86_400_000) + 1;
      return clamp(1, diff, DAYS_IN_YEAR);
    })();
    if (doyGuess) return padL + (doyGuess / (DAYS_IN_YEAR + 1)) * usableW;
    return padL + (frameIdx / Math.max(1, frames.length - 1)) * usableW;
  }, [current, frameIdx, frames.length, usableW]);

  const dots = useMemo(() => {
    return typesTop.map((t) => {
      const rank = currentRanks[t] ?? 0;
      const y = padT + rowGap * rank + rowGap * 0.5;
      // Horizontal spread: stack dots near the marker (like original) with type-based offset
      const hx = ((hashString(t) % 1000) / 1000 - 0.5) * 120;
      const x = clamp(padL + 10, markerX + hx, padL + usableW - 10);
      const val = current?.values[t] ?? 0;
      const intensity = metric === 'registered' ? Math.min(1, val / 1200) : Math.min(1, val / 8);
      const r = 3 + intensity * 3.2;
      return {
        type: t,
        x,
        y,
        r,
        color: TYPE_COLORS[t] ?? '#EDECEC',
        label: `${t} • ${val}`,
      };
    });
  }, [current?.values, currentRanks, markerX, metric, padL, padT, rowGap, typesTop, usableW]);

  // Play loop
  useEffect(() => {
    if (!inView) return;
    if (!isPlaying) return;
    if (frames.length <= 1) return;
    const id = window.setInterval(() => {
      setFrameIdx((i) => (i + 1) % frames.length);
    }, 950);
    return () => window.clearInterval(id);
  }, [frames.length, inView, isPlaying]);

  const prev = () => setFrameIdx((i) => (i - 1 + frames.length) % Math.max(1, frames.length));
  const next = () => setFrameIdx((i) => (i + 1) % Math.max(1, frames.length));

  return (
    <div ref={containerRef} className="relative w-full h-full">
      {/* Week label */}
      <div className="absolute -top-1 left-1/2 -translate-x-1/2 text-foreground/55 text-sm">
        {current?.weekLabel ?? (frames.length ? 'Loading…' : '')}
      </div>

      {/* Controls (like original) */}
      <div className="absolute left-0 bottom-0 flex items-center gap-2">
        <button type="button" className="timeline-nav-button" aria-label="Previous" onClick={prev}>
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          className="timeline-nav-button"
          aria-label={isPlaying ? 'Pause' : 'Play'}
          onClick={() => setIsPlaying((v) => !v)}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
        <button type="button" className="timeline-nav-button" aria-label="Next" onClick={next}>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Chart */}
      <svg className="absolute inset-0 w-full h-full" viewBox={`0 0 ${Math.max(1, w)} ${Math.max(1, h)}`} preserveAspectRatio="none">
        {/* faint grid */}
        {Array.from({ length: 120 }).map((_, i) => {
          const x = padL + (i / 119) * usableW;
          const strong = i % 10 === 0;
          return (
            <line
              key={`g-${i}`}
              x1={x}
              y1={padT}
              x2={x}
              y2={h - padB}
              stroke={strong ? 'rgba(237,236,236,0.05)' : 'rgba(237,236,236,0.02)'}
              strokeWidth={1}
            />
          );
        })}

        {/* marker */}
        <motion.line
          x1={markerX}
          y1={padT - 8}
          x2={markerX}
          y2={h - padB}
          stroke="rgba(0,0,0,0.55)"
          strokeWidth={3}
          initial={false}
          animate={{ x1: markerX, x2: markerX }}
          transition={{ type: 'spring', stiffness: 180, damping: 24 }}
        />

        {/* dots */}
        {dots.map((d) => (
          <motion.g key={d.type} initial={false} animate={{}}>
            <motion.circle
              cx={d.x}
              cy={d.y}
              r={d.r}
              fill={d.color}
              fillOpacity={0.95}
              initial={false}
              animate={{ cx: d.x, cy: d.y, r: d.r }}
              transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            >
              <title>{d.label}</title>
            </motion.circle>
          </motion.g>
        ))}
      </svg>
    </div>
  );
}

