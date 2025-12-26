'use client';

import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { TypewriterText } from '@/components/ui/TypewriterText';
import type {
  CommunityApiResponse,
  TimelineEvent,
} from '@/lib/communityApiTypes';
import { DAYS_IN_YEAR, MONTHS, type Month } from '@/lib/constants';
import { clamp, hashString } from '@/lib/utils';

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [phase, setPhase] = useState<'text' | 'timeline'>('text');
  const [typingStep, setTypingStep] = useState(0);
  const [data, setData] = useState<CommunityApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isZoomed, setIsZoomed] = useState(false);
  const timelineViewportRef = useRef<HTMLDivElement | null>(null);
  const [timelineViewportWidth, setTimelineViewportWidth] = useState(0);

  // Removed the fixed timeout that was cutting off the text
  /* useEffect(() => {
    const t1 = window.setTimeout(() => setPhase('timeline'), 900);
    return () => window.clearTimeout(t1);
  }, []); */

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch('/api/community');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as CommunityApiResponse;
        if (!cancelled) setData(json);
      } catch {
        // keep fallback UI
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (phase !== 'timeline' || isZoomed) return;
    const interval = window.setInterval(() => {
      setActiveIndex((prev) => {
        const len = data?.timelineEvents.length ?? 1;
        return len > 0 ? (prev + 1) % len : 0;
      });
    }, 3500);
    return () => window.clearInterval(interval);
  }, [data?.timelineEvents.length, isZoomed, phase]);

  const timelineEvents: TimelineEvent[] = useMemo(
    () => data?.timelineEvents ?? [],
    [data?.timelineEvents]
  );
  // dayBuckets kept in API for other sections if needed; not used here to match original look.
  const stats = data?.stats;

  const active = timelineEvents[activeIndex] ?? null;
  const mayIndex = useMemo(() => {
    if (timelineEvents.length === 0) return -1;
    return timelineEvents.findIndex((e) =>
      e.dateLabel.toLowerCase().startsWith('may ')
    );
  }, [timelineEvents]);

  useEffect(() => {
    if (phase !== 'timeline') {
      setIsZoomed(false);
      return;
    }
    if (timelineEvents.length === 0) return;

    // After the timeline appears, zoom into May for better readability.
    const targetIndex = mayIndex >= 0 ? mayIndex : 0;
    setActiveIndex(targetIndex);

    const t = window.setTimeout(() => setIsZoomed(true), 900);
    return () => window.clearTimeout(t);
  }, [mayIndex, phase, timelineEvents.length]);
  const activeMonth: Month = useMemo(() => {
    // timelineMilestones.month is short (e.g., 'May', 'Jun'). Normalize.
    const m = active?.dateLabel?.split(' ')[0] ?? 'May';
    const match = MONTHS.find((x) =>
      x.toLowerCase().startsWith(m.toLowerCase())
    );
    return match ?? 'May';
  }, [active?.dateLabel]);

  const activeX = useMemo(() => {
    const doy = active?.dayOfYear ?? null;
    if (doy === null) return 0.4 * 1000; // fallback
    return (doy / DAYS_IN_YEAR) * 1000;
  }, [active?.dayOfYear]);

  const activePct = useMemo(() => {
    const pct = (activeX / 1000) * 100;
    return clamp(6, pct, 94);
  }, [activeX]);

  const zoomScale = 2.15;
  const zoomX = useMemo(() => {
    if (timelineViewportWidth <= 0) return 0;
    const targetX = (activeX / 1000) * timelineViewportWidth;
    // We scale around top-left (0,0), then translate to center the active marker.
    const translateX = timelineViewportWidth / 2 - targetX * zoomScale;
    const minTranslateX = -timelineViewportWidth * (zoomScale - 1);
    return clamp(minTranslateX, translateX, 0);
  }, [activeX, timelineViewportWidth]);

  useEffect(() => {
    const el = timelineViewportRef.current;
    if (!el) return;

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      setTimelineViewportWidth(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const eventLines = useMemo(() => {
    // Build a dense-but-readable set of lines from *events* (not from every day),
    // so the pattern looks like the original YIR timeline.
    const lines: Array<{
      key: string;
      x: number; // 0..1000
      y1: number;
      y2: number;
      opacity: number;
      width: number;
    }> = [];

    if (timelineEvents.length === 0) return lines;

    // Estimate distribution to map registered -> height
    const regs = timelineEvents.map((e) => {
      // description contains "... • N registered • ..."
      const match = e.description.match(/•\s*([\d,]+)\s*registered/i);
      if (!match?.[1]) return 0;
      return Number(match[1].replace(/,/g, '')) || 0;
    });
    const maxReg = Math.max(1, ...regs);

    for (let i = 0; i < timelineEvents.length; i += 1) {
      const e = timelineEvents[i];
      const baseX = ((e.dayOfYear - 1) / (DAYS_IN_YEAR - 1)) * 1000;
      const h = hashString(e.id);

      // jitter in [-2.2, +2.2]
      const jitter = ((h % 1000) / 1000 - 0.5) * 4.4;

      const reg = regs[i] ?? 0;
      const regNorm = reg / maxReg; // 0..1

      // Height: 100..320, biased upward for bigger events
      const height = 100 + regNorm * 280;
      const y2 = 400;
      const y1 = Math.max(60, y2 - height);

      // Opacity: 0.10..0.50
      const opacity = Math.min(0.52, 0.1 + regNorm * 0.42);

      // Width: 1..2.6
      const width = Math.min(2.6, 1 + regNorm * 1.6);

      lines.push({
        key: e.id,
        x: baseX + jitter,
        y1,
        y2,
        opacity,
        width,
      });
    }

    return lines;
  }, [timelineEvents]);

  const goPrev = () =>
    setActiveIndex((prev) => {
      const len = timelineEvents.length;
      if (len <= 0) return 0;
      return (prev - 1 + len) % len;
    });
  const goNext = () =>
    setActiveIndex((prev) => {
      const len = timelineEvents.length;
      if (len <= 0) return 0;
      return (prev + 1) % len;
    });

  return (
    <section className='section-fullscreen relative overflow-hidden bg-background'>
      {/* Background look like Cursor YIR */}
      <div className='absolute inset-0 yir-lines-bg opacity-70' />
      <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0)_0%,rgba(0,0,0,0.55)_70%)]' />

      <div className='relative z-10 h-full w-full flex flex-col items-stretch justify-start'>
        <div className='w-full h-full flex flex-col'>
          {/* Text section (appears first, at the top) */}
          <motion.div
            className='pt-6 lg:pt-10 px-4 lg:px-8'
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className='text-foreground text-2xl tracking-wide mb-6'>
              <TypewriterText
                text='AMBASSADORS,'
                start={phase === 'text'}
                speedMs={46}
                varianceMs={14}
                onComplete={() => setTypingStep(1)}
              />
            </div>

            <div className='space-y-2'>
              <p className='text-foreground text-4xl md:text-5xl leading-tight'>
                <TypewriterText
                  text='2025 was a big year.'
                  start={phase === 'text' && typingStep >= 1}
                  delayMs={220}
                  speedMs={44}
                  varianceMs={16}
                  onComplete={() => setTypingStep(2)}
                />
              </p>
              <p className='text-foreground/95 text-2xl md:text-3xl leading-snug max-w-2xl'>
                <TypewriterText
                  text={`${stats?.totalEvents ?? 301} events, ${(
                    stats?.totalRegistered ?? 28547
                  ).toLocaleString()} registered, ${
                    stats?.uniqueCountries ?? 62
                  }+ countries, and ${stats?.totalHours ?? 867}+ hours.`}
                  start={phase === 'text' && typingStep >= 2}
                  delayMs={500}
                  speedMs={34}
                  varianceMs={14}
                  punctuationPauseMs={260}
                  onComplete={() => setTypingStep(3)}
                />
              </p>
            </div>

            <p className='text-foreground text-3xl md:text-4xl mt-6'>
              <TypewriterText
                text='Ready to take a look back?'
                start={phase === 'text' && typingStep >= 3}
                delayMs={800}
                speedMs={44}
                varianceMs={16}
                onComplete={() => setPhase('timeline')}
              />
            </p>
          </motion.div>

          {/* Timeline section (appears after text, below, full width) */}
          <motion.div
            className='flex-1 flex flex-col justify-end pb-6 lg:pb-10 w-full'
            initial={{ opacity: 0, y: 18 }}
            animate={
              phase === 'timeline'
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 18 }
            }
            transition={{ duration: 0.55, ease: [0.25, 0.4, 0.25, 1] }}
          >
            <div className='timeline-centered-wrapper w-full max-w-none'>
              <div className='timeline-container'>
                {/* Month labels */}
                <div className='px-4 lg:px-8'>
                  <div className='grid grid-cols-12 items-center text-foreground/40 text-[12px] md:text-[13px] tracking-[0.28em]'>
                    {MONTHS.map((m) => (
                      <div key={m} className='text-center'>
                        <span
                          className={`timeline-month ${
                            m === activeMonth ? 'active' : ''
                          }`}
                          style={{
                            color: m === activeMonth ? '#EDECEC' : undefined,
                            opacity: m === activeMonth ? 1 : 0.3,
                            fontWeight: m === activeMonth ? 700 : 600,
                          }}
                        >
                          {m}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Vertical tick lines (SVG), with highlighted active tick */}
                <div
                  ref={timelineViewportRef}
                  className='relative w-full h-[420px] flex items-center justify-center overflow-hidden'
                >
                  {/* Fade edges like original */}
                  <div className='pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-background to-transparent' />
                  <div className='pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-background to-transparent' />

                  <motion.svg
                    className='absolute inset-0 w-full h-full'
                    viewBox='0 0 1000 420'
                    preserveAspectRatio='none'
                    style={{ transformOrigin: '0px 0px' }}
                    animate={{
                      scale: isZoomed ? zoomScale : 1,
                      x: isZoomed ? zoomX : 0,
                    }}
                    transition={{
                      duration: 0.9,
                      ease: [0.2, 0.8, 0.2, 1],
                    }}
                  >
                    {/* Month group guides */}
                    {Array.from({ length: 12 }).map((_, i) => {
                      const x = (i / 11) * 1000;
                      return (
                        <line
                          key={`m-${i}`}
                          x1={x}
                          y1={70}
                          x2={x}
                          y2={400}
                          stroke='rgba(237,236,236,0.12)'
                          strokeWidth={1.5}
                        />
                      );
                    })}

                    {/* Subtle background ticks (very faint) */}
                    {Array.from({ length: 160 }).map((_, i) => {
                      const x = (i / 159) * 1000;
                      const isStrong = i % 10 === 0;
                      return (
                        <line
                          key={`bg-${i}`}
                          x1={x}
                          y1={95}
                          x2={x}
                          y2={400}
                          stroke={
                            isStrong
                              ? 'rgba(237,236,236,0.06)'
                              : 'rgba(237,236,236,0.03)'
                          }
                          strokeWidth={1}
                        />
                      );
                    })}

                    {/* Event lines (from CSV) */}
                    {eventLines.map((l) => (
                      <line
                        key={`ev-${l.key}`}
                        x1={l.x}
                        y1={l.y1}
                        x2={l.x}
                        y2={l.y2}
                        stroke={`rgba(237,236,236,${l.opacity})`}
                        strokeWidth={l.width}
                      />
                    ))}

                    {/* Active marker (orange like original) */}
                    <line
                      x1={activeX}
                      y1={50}
                      x2={activeX}
                      y2={410}
                      stroke='#f97316'
                      strokeWidth={3}
                    />
                  </motion.svg>

                  {/* Label above active marker */}
                  <div
                    className='absolute top-0 hint-card text-left'
                    style={{
                      left: `${activePct}%`,
                      transform: 'translateX(-50%)',
                    }}
                  >
                    <p className='text-foreground/60 text-sm'>
                      {active?.dateLabel ?? (isLoading ? 'Loading…' : '')}
                    </p>
                    <p className='text-foreground text-lg leading-snug'>
                      {active?.title ?? ''}
                    </p>
                    <p className='text-foreground/60 text-sm'>
                      {active?.description ?? ''}
                    </p>
                  </div>

                  {/* Nav buttons (prev/next) */}
                  <div className='absolute left-4 bottom-4 flex items-center gap-2'>
                    <button
                      type='button'
                      aria-label='Go to previous event'
                      className='timeline-nav-button'
                      onClick={goPrev}
                    >
                      <ChevronLeft className='w-4 h-4' />
                    </button>
                    <button
                      type='button'
                      aria-label='Go to next event'
                      className='timeline-nav-button'
                      onClick={goNext}
                    >
                      <ChevronRight className='w-4 h-4' />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
