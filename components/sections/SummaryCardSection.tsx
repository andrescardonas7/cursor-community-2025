'use client';

import { TypewriterText } from '@/components/ui/TypewriterText';
import type { CommunityApiResponse, TimelineEvent } from '@/lib/communityApiTypes';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { Check, Copy, Download } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';

function clamp(min: number, value: number, max: number): number {
  return Math.max(min, Math.min(value, max));
}

function parseIsoDateUtc(iso: string): Date | null {
  if (!iso || iso.length < 10) return null;
  const y = Number(iso.slice(0, 4));
  const m = Number(iso.slice(5, 7));
  const d = Number(iso.slice(8, 10));
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return null;
  return new Date(Date.UTC(y, m - 1, d));
}

function daysBetweenUtc(a: Date, b: Date): number {
  const MS_PER_DAY = 86_400_000;
  const da = Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate());
  const db = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate());
  return Math.floor((db - da) / MS_PER_DAY);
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

function longestStreakDays(dateIsos: string[]): number {
  const set = new Set<number>();
  for (const iso of dateIsos) {
    const d = parseIsoDateUtc(iso);
    if (!d) continue;
    const day = Math.floor(d.getTime() / 86_400_000);
    set.add(day);
  }
  const days = Array.from(set).sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  let prev: number | null = null;
  for (const day of days) {
    if (prev === null || day === prev + 1) run += 1;
    else run = 1;
    prev = day;
    best = Math.max(best, run);
  }
  return best;
}

function formatDateShortUtc(dateUtc: Date): string {
  const month = dateUtc.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  const day = dateUtc.getUTCDate();
  return `${month} ${day}`;
}

export function SummaryCardSection() {
  const [data, setData] = useState<CommunityApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [showThankYou, setShowThankYou] = useState(true);
  const [showSummaryCard, setShowSummaryCard] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { once: true, margin: '-15% 0px' });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch('/api/community');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as CommunityApiResponse;
        if (!cancelled) setData(json);
      } catch {
        // noop
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const events: TimelineEvent[] = useMemo(
    () => data?.timelineEvents ?? [],
    [data?.timelineEvents]
  );
  const dayBuckets = useMemo(
    () => data?.dayBuckets ?? [],
    [data?.dayBuckets]
  );

  const derived = useMemo(() => {
    const today = new Date();
    const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));

    const dates = events
      .map((e) => parseIsoDateUtc(e.dateIso))
      .filter((d): d is Date => Boolean(d))
      .sort((a, b) => a.getTime() - b.getTime());

    const first = dates[0] ?? todayUtc;
    const last = dates[dates.length - 1] ?? todayUtc;
    const joinedDaysAgo = Math.max(0, daysBetweenUtc(first, todayUtc));
    const activeSpanDays = Math.max(1, daysBetweenUtc(first, last) + 1);

    const uniqueActiveDays = new Set(events.map((e) => e.dateIso)).size;
    const streak = longestStreakDays(events.map((e) => e.dateIso));

    const typeCounts: Record<string, number> = {};
    for (const e of events) {
      const t = normalizeEventType(e.eventType);
      typeCounts[t] = (typeCounts[t] ?? 0) + 1;
    }
    const topTypes = Object.entries(typeCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([t]) => t);

    const peakEvent = [...events].sort((a, b) => (b.registered ?? 0) - (a.registered ?? 0))[0] ?? null;

    return {
      first,
      last,
      joinedDaysAgo,
      activeSpanDays,
      uniqueActiveDays,
      streak,
      topTypes,
      peakEvent,
    };
  }, [events]);

  const stats = data?.stats;

  const dayDotGrid = useMemo(() => {
    const COLS = 14;
    const ROWS = 26;
    const total = COLS * ROWS;
    const cells: Array<{ key: string; v: number; hot: boolean }> = Array.from({ length: total }, (_, i) => ({
      key: `d-${i}`,
      v: 0,
      hot: false,
    }));

    const byDay = new Map<number, number>();
    for (const b of dayBuckets) {
      byDay.set(b.dayOfYear, b.events);
    }

    const values = Array.from(byDay.values());
    values.sort((a, b) => b - a);
    const hotThreshold = values[Math.min(10, values.length - 1)] ?? 99;

    for (let day = 1; day <= 365; day += 1) {
      const idx = clamp(0, day - 1, total - 1);
      const v = byDay.get(day) ?? 0;
      const hot = v >= hotThreshold && v > 0;
      cells[idx] = { key: `day-${day}`, v, hot };
    }

    const maxV = Math.max(1, ...cells.map((c) => c.v));
    return { COLS, ROWS, cells, maxV };
  }, [dayBuckets]);

  const summaryLines = useMemo(() => {
    const lines: string[] = [];
    lines.push('Cursor Community Year in Review 2025');
    lines.push(`Started hosting: ${formatDateShortUtc(derived.first)} (${derived.joinedDaysAgo} days ago)`);
    lines.push(`Events: ${stats?.totalEvents ?? events.length}`);
    lines.push(`Registered: ${(stats?.totalRegistered ?? 0).toLocaleString()}`);
    lines.push(`Countries: ${stats?.uniqueCountries ?? 0}`);
    lines.push(`Cities: ${stats?.uniqueCities ?? 0}`);
    lines.push(`Hours: ${stats?.totalHours ?? 0}`);
    lines.push(`Active days: ${derived.uniqueActiveDays} / span ${derived.activeSpanDays} days`);
    lines.push(`Streak: ${derived.streak}d`);
    lines.push(`Top event types: ${derived.topTypes.join(', ')}`);
    if (derived.peakEvent) {
      lines.push(
        `Peak event: ${derived.peakEvent.title} (${derived.peakEvent.registered.toLocaleString()} registered)`
      );
    }
    return lines.join('\n');
  }, [derived, events.length, stats]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summaryLines);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      // ignore
    }
  };

  const download = async () => {
    setDownloading(true);
    try {
      const blob = new Blob([summaryLines], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cursor-community-summary-2025.txt';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      window.setTimeout(() => setDownloading(false), 600);
    }
  };

  const handleThankYouComplete = () => {
    setTimeout(() => {
      setShowThankYou(false);
      setTimeout(() => {
        setShowSummaryCard(true);
      }, 500);
    }, 2000);
  };

  return (
    <section ref={sectionRef} className="section-fullscreen relative overflow-hidden bg-background py-20 px-4">
      <div className="absolute inset-0 dot-grid-bg opacity-15" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0)_0%,rgba(0,0,0,0.55)_70%)]" />

      <div className="max-w-7xl mx-auto relative z-10 flex flex-col items-center justify-center h-full">
        <AnimatePresence mode="wait">
          {showThankYou && (
            <motion.div
              key="thank-you"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <p className="text-foreground text-lg md:text-xl text-center">
                <TypewriterText
                  text="Thank you for building community with us this year."
                  start={inView && !isLoading && showThankYou}
                  speedMs={34}
                  varianceMs={10}
                  caret={false}
                  onComplete={handleThankYouComplete}
                />
              </p>
            </motion.div>
          )}

          {showSummaryCard && (
            <motion.div
              key="summary-card"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="w-full flex flex-col items-center"
            >
              <p className="text-foreground/70 text-sm tracking-[0.25em] uppercase mb-6">
                SUMMARY CARD
              </p>

              {/* Card */}
              <div
                className="rounded-2xl shadow-[0_0_0_1px_rgba(0,0,0,0.08)]"
                style={{
                  width: 540,
                  height: 540,
                  background: '#1B1913',
                  color: '#EDECEC',
                }}
              >
                <div
                  className="h-full w-full p-5 grid"
                  style={{ gridTemplateColumns: '240px 240px', gridTemplateRows: '500px', gap: 20 }}
                >
                  {/* Left column */}
                  <div className="flex flex-col">
                    <div>
                      <p className="text-[#EDECEC]/55 text-sm">
                        Joined {derived.joinedDaysAgo} Days Ago
                      </p>
                    </div>

                    <div className="mt-6">
                      <p className="text-[#EDECEC]/55 text-sm">Event Types</p>
                      <div className="mt-2 space-y-1">
                        {[0, 1, 2].map((i) => (
                          <div key={i} className="flex items-baseline gap-3">
                            <span className="text-[#EDECEC]/55 w-4 text-right">{i + 1}</span>
                            <span className="text-[#EDECEC] text-lg font-medium">
                              {derived.topTypes[i] ?? '—'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-auto">
                      <div className="grid grid-cols-2 gap-x-10 gap-y-6">
                        {[
                          { label: 'Events', value: String(stats?.totalEvents ?? events.length) },
                          { label: 'Countries', value: String(stats?.uniqueCountries ?? 0) },
                          { label: 'Registered', value: (stats?.totalRegistered ?? 0).toLocaleString() },
                          { label: 'Streak', value: `${derived.streak}d` },
                        ].map((item) => (
                          <div key={item.label}>
                            <p className="text-[#EDECEC]/55 text-sm">{item.label}</p>
                            <p className="text-[#EDECEC] text-2xl font-semibold mt-1">{item.value}</p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-8 flex items-center gap-3">
                        <Image
                          src="/logo/CUBE_2D_DARK.svg"
                          alt="Cursor cube logo"
                          width={20}
                          height={20}
                          className="w-5 h-5"
                          priority
                        />
                        <span className="text-[#EDECEC]/70 text-lg">cursor.com/2025</span>
                      </div>
                    </div>
                  </div>

                  {/* Right column: modern days grid */}
                  <div className="h-full w-full flex items-start justify-end">
                    <div
                      aria-label="Days activity grid"
                      className="grid"
                      style={{
                        width: 240,
                        height: 500,
                        gridTemplateColumns: `repeat(${dayDotGrid.COLS}, 1fr)`,
                        gridTemplateRows: `repeat(${dayDotGrid.ROWS}, 1fr)`,
                        gap: 8,
                        paddingTop: 6,
                      }}
                    >
                      {dayDotGrid.cells.map((c) => {
                        const intensity = c.v / dayDotGrid.maxV;
                        // Use #F54E00 for hot days, #26251E for inactive
                        const hotColor = `rgba(245, 78, 0, ${0.4 + intensity * 0.6})`;
                        const inactiveColor = `rgba(38, 37, 30, ${0.6 + intensity * 0.2})`;
                        const dotBg = c.hot ? hotColor : (c.v > 0 ? `rgba(245, 78, 0, ${0.15 + intensity * 0.25})` : inactiveColor);
                        return (
                          <div
                            key={c.key}
                            className="modern-days-grid-dot rounded-full"
                            style={{
                              backgroundColor: dotBg,
                              opacity: c.v > 0 ? 0.6 + intensity * 0.4 : 0.6,
                            }}
                            title={c.v ? `${c.v} events` : 'No events'}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-8 flex items-center gap-3">
                <button
                  type="button"
                  className="px-5 py-2 rounded-full text-base font-medium transition-opacity bg-foreground text-background disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-2"
                  onClick={download}
                  disabled={downloading}
                >
                  <Download className="w-4 h-4" />
                  <span className="text-sm">{downloading ? 'Downloading…' : 'Download'}</span>
                </button>
                <button
                  type="button"
                  className="px-5 py-2 rounded-full text-base font-medium transition-opacity bg-background text-foreground border border-foreground/10 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-2"
                  onClick={copy}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span className="text-sm">{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
