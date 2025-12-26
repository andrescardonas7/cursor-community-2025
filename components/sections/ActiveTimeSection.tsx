'use client';

import { TypewriterText } from '@/components/ui/TypewriterText';
import type { TimelineEvent } from '@/lib/communityApiTypes';
import { MONTHS, WEEKDAYS, type Month, type Weekday } from '@/lib/constants';
import { motion, useInView } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';

type CommunityResponse = Readonly<{
  timelineEvents: TimelineEvent[];
}>;

function parseIsoDateUtc(iso: string): Date | null {
  // YYYY-MM-DD
  if (!iso || iso.length < 10) return null;
  const y = Number(iso.slice(0, 4));
  const m = Number(iso.slice(5, 7));
  const d = Number(iso.slice(8, 10));
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d))
    return null;
  return new Date(Date.UTC(y, m - 1, d));
}

function weekdayFromDateUtc(dateUtc: Date): Weekday {
  // JS: 0=Sun..6=Sat. We want Mon..Sun.
  const d = dateUtc.getUTCDay();
  const map: Record<number, Weekday> = {
    0: 'Sun',
    1: 'Mon',
    2: 'Tue',
    3: 'Wed',
    4: 'Thu',
    5: 'Fri',
    6: 'Sat',
  };
  return map[d] ?? 'Mon';
}

function maxKey<T extends string>(counts: Record<T, number>): T {
  const entries = Object.entries(counts) as Array<[T, number]>;
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0]?.[0] ?? (Object.keys(counts)[0] as T);
}

function maxValue(counts: Record<string, number>): number {
  return Math.max(1, ...Object.values(counts));
}

export function ActiveTimeSection() {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { once: true, margin: '-15% 0px' });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch('/api/community');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as CommunityResponse;
        if (!cancelled) setEvents(json.timelineEvents ?? []);
      } catch {
        // keep empty
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const { monthCounts, heatmapCounts, peakMonth, peakWeekday } = useMemo(() => {
    const monthCountsInit = Object.fromEntries(
      MONTHS.map((m) => [m, 0])
    ) as Record<Month, number>;
    const weekdayCountsInit = Object.fromEntries(
      WEEKDAYS.map((d) => [d, 0])
    ) as Record<Weekday, number>;

    const grid: Record<Month, Record<Weekday, number>> = Object.fromEntries(
      MONTHS.map((m) => [m, Object.fromEntries(WEEKDAYS.map((d) => [d, 0]))])
    ) as Record<Month, Record<Weekday, number>>;

    for (const e of events) {
      const d = parseIsoDateUtc(e.dateIso);
      if (!d) continue;
      const month = MONTHS[d.getUTCMonth()] ?? 'Jan';
      const weekday = weekdayFromDateUtc(d);
      monthCountsInit[month] += 1;
      weekdayCountsInit[weekday] += 1;
      grid[month][weekday] += 1;
    }

    const peakMonth = maxKey(monthCountsInit);
    const peakWeekday = maxKey(weekdayCountsInit);
    return {
      monthCounts: monthCountsInit,
      heatmapCounts: grid,
      peakMonth,
      peakWeekday,
    };
  }, [events]);

  const monthMax = useMemo(() => maxValue(monthCounts), [monthCounts]);
  const cellMax = useMemo(() => {
    const vals: number[] = [];
    for (const m of MONTHS) {
      for (const d of WEEKDAYS) vals.push(heatmapCounts[m][d]);
    }
    return Math.max(1, ...vals);
  }, [heatmapCounts]);

  const shouldAnimate = inView && !isLoading;

  return (
    <section
      ref={sectionRef}
      className='section-fullscreen relative overflow-hidden bg-background py-10 px-4'
    >
      <div className='absolute inset-0 dot-grid-bg opacity-15' />
      <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0)_0%,rgba(0,0,0,0.55)_70%)]' />

      <div className='max-w-7xl mx-auto relative z-10 h-full w-full flex flex-col'>
        {/* Text - Top left, outside the chart */}
        <motion.div
          className='flex-shrink-0 mb-6'
          initial={{ opacity: 0 }}
          animate={shouldAnimate ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <motion.p
            className='text-foreground/70 text-sm tracking-[0.25em] uppercase relative min-h-[20px]'
            initial={{ x: -20, opacity: 0 }}
            animate={
              shouldAnimate ? { x: 0, opacity: 1 } : { x: -20, opacity: 0 }
            }
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <TypewriterText
              text='ACTIVE TIME'
              start={shouldAnimate}
              speedMs={34}
              varianceMs={10}
              caret={false}
              className='absolute left-1 md:left-10 top-[1px] flex flex-wrap text-left'
            />
          </motion.p>

          <motion.h2
            className='text-foreground text-2xl md:text-4xl font-bold mt-2 relative min-h-[44px]'
            initial={{ x: -30, opacity: 0 }}
            animate={
              shouldAnimate ? { x: 0, opacity: 1 } : { x: -30, opacity: 0 }
            }
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <TypewriterText
              text="Here's when the community hosted events most:"
              start={shouldAnimate}
              delayMs={120}
              speedMs={42}
              varianceMs={14}
              punctuationPauseMs={220}
              caret={false}
              className='absolute left-1 md:left-10 top-[1px] flex flex-wrap text-left text-[rgba(237,236,236,1)]'
            />
          </motion.h2>

          <motion.div
            className='mt-4 flex flex-wrap items-center gap-4'
            initial={{ y: 20, opacity: 0 }}
            animate={
              shouldAnimate ? { y: 0, opacity: 1 } : { y: 20, opacity: 0 }
            }
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <div className='glass-card px-5 py-3 border border-white/10'>
              <p className='text-foreground/55 text-xs tracking-[0.22em] uppercase'>
                <TypewriterText
                  text='Month'
                  start={shouldAnimate}
                  delayMs={520}
                  speedMs={28}
                  varianceMs={10}
                  caret={false}
                />
              </p>
              <p className='text-foreground text-xl font-semibold mt-1'>
                <TypewriterText
                  text={peakMonth}
                  start={shouldAnimate}
                  delayMs={720}
                  speedMs={36}
                  varianceMs={10}
                  caret={false}
                />
              </p>
            </div>

            <div className='glass-card px-5 py-3 border border-white/10'>
              <p className='text-foreground/55 text-xs tracking-[0.22em] uppercase'>
                <TypewriterText
                  text='Day'
                  start={shouldAnimate}
                  delayMs={520}
                  speedMs={28}
                  varianceMs={10}
                  caret={false}
                />
              </p>
              <p className='text-foreground text-xl font-semibold mt-1'>
                <TypewriterText
                  text={`${peakWeekday}s`}
                  start={shouldAnimate}
                  delayMs={720}
                  speedMs={36}
                  varianceMs={10}
                  caret={false}
                />
              </p>
            </div>
          </motion.div>

          <motion.p
            className='mt-3 text-foreground/40 text-sm'
            initial={{ y: 15, opacity: 0 }}
            animate={
              shouldAnimate ? { y: 0, opacity: 1 } : { y: 15, opacity: 0 }
            }
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <TypewriterText
              text='Darker tiles mean more events. Hover a tile to see the exact count.'
              start={shouldAnimate}
              delayMs={980}
              speedMs={28}
              varianceMs={10}
              punctuationPauseMs={260}
              caret={false}
            />
          </motion.p>
        </motion.div>

        {/* Chart - Full available space below text */}
        <div className='glass-card border border-white/10 overflow-hidden flex-1 min-h-0 w-full'>
          {/* Month axis */}
          <div className='px-6 pt-6'>
            <div className='grid grid-cols-12 items-center text-foreground/35 text-[12px] md:text-[13px] tracking-[0.28em] mb-3'>
              {MONTHS.map((m) => (
                <div key={m} className='text-center'>
                  <span className='select-none font-semibold'>
                    {m.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className='relative px-6 pb-8'>
            <div className='grid grid-cols-[48px_1fr] gap-4 items-start'>
              {/* Day labels */}
              <div className='pt-2'>
                {WEEKDAYS.map((d, idx) => (
                  <div
                    key={d}
                    className='h-[40px] flex items-center justify-end pr-2 text-foreground/50 text-xs tracking-[0.18em] uppercase'
                    style={{ marginTop: idx === 0 ? 0 : 8 }}
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Heatmap grid */}
              <div className='overflow-hidden'>
                <div className='grid grid-cols-12 gap-2'>
                  {MONTHS.map((m) => (
                    <div key={m} className='flex flex-col gap-2'>
                      {WEEKDAYS.map((d) => {
                        const v = heatmapCounts[m][d];
                        const intensity = v / cellMax; // 0..1
                        const isPeakMonth = m === peakMonth;
                        const isPeakDay = d === peakWeekday;
                        const border =
                          isPeakMonth || isPeakDay
                            ? 'rgba(249,115,22,0.55)'
                            : 'rgba(237,236,236,0.10)';
                        const bg = `rgba(237,236,236,${
                          0.06 + intensity * 0.38
                        })`;
                        const scale = isPeakMonth && isPeakDay ? 1.02 : 1;

                        return (
                          <div
                            key={`${m}-${d}`}
                            className='rounded-md border transition-transform'
                            style={{
                              height: 40,
                              background: bg,
                              borderColor: border,
                              transform: `scale(${scale})`,
                            }}
                            title={`${m} • ${d}: ${v} events`}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Month totals (subtle bars) */}
            <div className='mt-6 grid grid-cols-12 gap-2 items-end'>
              {MONTHS.map((m) => {
                const v = monthCounts[m];
                const height = 6 + (v / monthMax) * 34;
                const isPeak = m === peakMonth;
                return (
                  <div key={`bar-${m}`} className='flex flex-col items-center'>
                    <div
                      className='w-full rounded-sm'
                      style={{
                        height,
                        background: isPeak
                          ? 'rgba(249,115,22,0.55)'
                          : 'rgba(237,236,236,0.12)',
                      }}
                      title={`${m}: ${v} events`}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
