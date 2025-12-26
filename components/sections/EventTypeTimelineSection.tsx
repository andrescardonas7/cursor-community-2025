'use client';

import { EventTypeBumpChart } from '@/components/charts/EventTypeBumpChart';
import { TypewriterText } from '@/components/ui/TypewriterText';
import type {
  CommunityApiResponse,
  TimelineEvent,
} from '@/lib/communityApiTypes';
import { EVENT_TYPE_COLORS, MONTHS } from '@/lib/constants';
import { clamp } from '@/lib/utils';
import { motion, useInView } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';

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

function monthIndexFromIso(dateIso: string): number {
  // YYYY-MM-DD
  const m = Number(dateIso.slice(5, 7));
  if (!Number.isFinite(m)) return 0;
  return clamp(0, m - 1, 11);
}

export function EventTypeTimelineSection() {
  const [data, setData] = useState<CommunityApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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

  const eventTypes = useMemo(() => {
    const set = new Set<string>();
    for (const e of events) set.add(normalizeEventType(e.eventType));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [events]);

  const goToChangedTimes = useMemo(() => {
    // "go-to" = most common eventType per month; count changes month-to-month
    const perMonth: Array<Record<string, number>> = Array.from(
      { length: 12 },
      () => ({})
    );
    for (const e of events) {
      const mi = monthIndexFromIso(e.dateIso);
      const k = normalizeEventType(e.eventType);
      perMonth[mi][k] = (perMonth[mi][k] ?? 0) + 1;
    }
    const winners: Array<string | null> = perMonth.map((m) => {
      const entries = Object.entries(m);
      if (entries.length === 0) return null;
      entries.sort((a, b) => b[1] - a[1]);
      return entries[0][0] ?? null;
    });
    let changes = 0;
    let prev: string | null = null;
    for (const w of winners.filter(Boolean)) {
      const ww = w as string;
      if (prev && ww !== prev) changes += 1;
      prev = ww;
    }
    return changes;
  }, [events]);

  const typeRows = useMemo(() => {
    // Put the most frequent types first (like "model list" in original)
    const counts: Record<string, number> = {};
    for (const e of events) {
      const k = normalizeEventType(e.eventType);
      counts[k] = (counts[k] ?? 0) + 1;
    }
    return [...eventTypes].sort((a, b) => (counts[b] ?? 0) - (counts[a] ?? 0));
  }, [eventTypes, events]);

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
              text='Event Timeline'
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
              text={`You experimented with ${
                eventTypes.length || 0
              } event types.`}
              start={shouldAnimate}
              delayMs={120}
              speedMs={42}
              varianceMs={14}
              punctuationPauseMs={220}
              caret={false}
              className='absolute left-1 md:left-10 top-[1px] flex flex-wrap text-left'
            />
          </motion.h2>

          <motion.p
            className='text-foreground/80 text-lg md:text-2xl mt-2 relative min-h-[32px]'
            initial={{ x: -25, opacity: 0 }}
            animate={
              shouldAnimate ? { x: 0, opacity: 1 } : { x: -25, opacity: 0 }
            }
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <TypewriterText
              text={`And your go-to changed ${goToChangedTimes} times.`}
              start={shouldAnimate}
              delayMs={520}
              speedMs={40}
              varianceMs={14}
              punctuationPauseMs={240}
              caret={false}
              className='absolute left-1 md:left-10 top-[1px] flex flex-wrap text-left'
            />
          </motion.p>

          {/* Legend */}
          <motion.div
            className='mt-4 flex flex-wrap items-center gap-x-4 gap-y-2'
            initial={{ y: 20, opacity: 0 }}
            animate={
              shouldAnimate ? { y: 0, opacity: 1 } : { y: 20, opacity: 0 }
            }
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            {typeRows.slice(0, 6).map((t, idx) => (
              <div
                key={t}
                className='flex items-center gap-2 text-foreground/80'
              >
                <span
                  className='w-2 h-2 rounded-full'
                  style={{ background: EVENT_TYPE_COLORS[t] ?? '#EDECEC' }}
                />
                <span className='text-xs'>
                  <TypewriterText
                    text={t}
                    start={shouldAnimate}
                    delayMs={900 + idx * 70}
                    speedMs={34}
                    varianceMs={10}
                    punctuationPauseMs={220}
                    caret={false}
                  />
                </span>
              </div>
            ))}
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
              text='Hover the chart to preview events. Use play/pause to animate through the year.'
              start={shouldAnimate}
              delayMs={1200}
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
            <div className='grid grid-cols-12 items-center text-foreground/35 text-[12px] md:text-[13px] tracking-[0.28em] mb-2'>
              {MONTHS.map((m) => (
                <div key={m} className='text-center'>
                  <span className='select-none font-semibold'>
                    {m.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className='relative h-[calc(100%-80px)] px-4 pb-6'>
            <div className='pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-background to-transparent z-10' />
            <div className='pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-background to-transparent z-10' />
            <EventTypeBumpChart
              events={events}
              inView={shouldAnimate}
              metric='events'
              topN={6}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
