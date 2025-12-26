'use client';

import type { CommunityApiResponse, TimelineEvent } from '@/lib/communityApiTypes';
import { DAYS_IN_YEAR } from '@/lib/constants';
import { clamp, hashString } from '@/lib/utils';
import { TypewriterText } from '@/components/ui/TypewriterText';
import { motion, useInView } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';

type BubbleSeed = Readonly<{
  id: string;
  r: number;
  title: string;
  baseX01: number; // 0..1 (mapped from dayOfYear)
  tone: 'neutral' | 'accent';
}>;

function seededFloat01(seed: number): number {
  // xorshift32
  let x = seed || 1;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  return ((x >>> 0) % 10_000) / 10_000;
}

function radiusFromRegistered(registered: number): number {
  // Small, readable bubbles. Keep within safe bounds.
  const r = 2.2 + Math.sqrt(Math.max(0, registered)) * 0.18;
  return clamp(2.6, r, 12);
}

type BubbleRuntime = Readonly<{
  id: string;
  x: number;
  y: number;
  r: number;
  vx: number; // px/s
  vy: number; // px/s
  seed: number;
  title: string;
  tone: 'neutral' | 'accent';
  baseX01: number;
}>;

function buildSeeds(events: TimelineEvent[]): BubbleSeed[] {
  return events.map((e) => {
    const seed = hashString(e.id);
    const fx = seededFloat01(seed);
    const r = radiusFromRegistered(e.registered);
    const baseX01 = clamp(0, (e.dayOfYear - 1) / (DAYS_IN_YEAR - 1), 1);

    return {
      id: e.id,
      r,
      title: `${e.dateLabel} • ${e.title}`,
      baseX01,
      tone: fx > 0.76 ? 'accent' : 'neutral',
    } as const;
  });
}

function initBubbles(seeds: BubbleSeed[], w: number, h: number): BubbleRuntime[] {
  const pad = 18;
  const usableW = Math.max(1, w - pad * 2);
  const usableH = Math.max(1, h - pad * 2);

  return seeds.map((s) => {
    const seed = hashString(s.id);
    const fx = seededFloat01(seed);
    const fy = seededFloat01(seed ^ 0xa1b2c3d4);

    const baseX = pad + s.baseX01 * usableW;
    const x = clamp(pad, baseX + (fx - 0.5) * 56, w - pad);
    const y = pad + fy * usableH;

    // Falling speed biased by radius (bigger == faster) but still subtle.
    const vy = 18 + s.r * 8 + seededFloat01(seed ^ 0x7f4a7c15) * 14;
    // Slight horizontal drift.
    const vx = (seededFloat01(seed ^ 0x3c6ef372) - 0.5) * 10;

    return {
      id: s.id,
      x,
      y,
      r: s.r,
      vx,
      vy,
      seed,
      title: s.title,
      tone: s.tone,
      baseX01: s.baseX01,
    } as const;
  });
}

export function PhysicsEventsSection() {
  const [data, setData] = useState<CommunityApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const headerRef = useRef<HTMLDivElement | null>(null);
  // Trigger typing when the header actually enters the viewport (avoid running on initial load
  // when the section might already be partially visible on tall screens).
  const headerInView = useInView(headerRef, { once: true, margin: '0px 0px -50% 0px' });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  const [isDragging, setIsDragging] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(
    null
  );
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);
  const bubblesRef = useRef<BubbleRuntime[]>([]);
  const [bubbles, setBubbles] = useState<BubbleRuntime[]>([]);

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
    const el = containerRef.current;
    if (!el) return;

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const seeds = useMemo(() => {
    if (!data?.timelineEvents) return [];
    return buildSeeds(data.timelineEvents);
  }, [data?.timelineEvents]);

  // Initialize (or re-init) bubbles when data/size changes
  useEffect(() => {
    if (seeds.length === 0 || size.w <= 0 || size.h <= 0) return;
    const initial = initBubbles(seeds, size.w, size.h);
    bubblesRef.current = initial;
    setBubbles(initial);
    // Ensure animation timing starts fresh right after we have bubbles.
    lastTsRef.current = null;
  }, [seeds, size.h, size.w]);

  // Animation loop: floating / falling bubbles background
  useEffect(() => {
    if (size.w <= 0 || size.h <= 0) return;
    // Start animating as soon as we have seeds/bubbles. Previously this effect only
    // depended on size, so if data arrived after first measure, the loop never started.
    if (seeds.length === 0 || bubblesRef.current.length === 0) return;

    const pad = 22;

    const tick = (ts: number) => {
      const last = lastTsRef.current ?? ts;
      lastTsRef.current = ts;
      const dt = clamp(0, (ts - last) / 1000, 0.05); // cap delta to avoid jumps

      const w = size.w;
      const h = size.h;
      const usableW = Math.max(1, w - pad * 2);

      const next = bubblesRef.current.map((b) => {
        const wave = Math.sin(ts / 1000 + (b.seed % 1000) / 1000) * 6;
        const driftBackToBase =
          (pad + b.baseX01 * usableW - b.x) * 0.08; // gentle pull to keep structure

        let x = b.x + (b.vx + wave + driftBackToBase) * dt;
        let y = b.y + b.vy * dt;

        // Wrap around (falling)
        if (y > h + pad) {
          const fx = seededFloat01(b.seed ^ Math.floor(ts));
          const baseX = pad + b.baseX01 * usableW;
          x = clamp(pad, baseX + (fx - 0.5) * 70, w - pad);
          y = -pad - seededFloat01(b.seed ^ 0x1234abcd) * 120;
        }

        // Keep within horizontal bounds (soft wrap)
        if (x < -pad) x = w + pad;
        if (x > w + pad) x = -pad;

        return { ...b, x, y } as const;
      });

      bubblesRef.current = next;
      // Re-render at ~60fps; React handles it fine at this scale.
      setBubbles(next);
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
    };
  }, [seeds.length, size.h, size.w]);

  // Auto-focus May after load: pan so May sits near center.
  useEffect(() => {
    if (!data?.timelineEvents || size.w <= 0) return;
    const may = data.timelineEvents.find((e) => e.dateLabel.toLowerCase().startsWith('may '));
    if (!may) return;
    const targetX = ((may.dayOfYear - 1) / (365 - 1)) * size.w;
    setPan((prev) => ({ ...prev, x: clamp(-size.w * 0.35, size.w / 2 - targetX, size.w * 0.35) }));
  }, [data?.timelineEvents, size.w]);

  const onPointerDown: React.PointerEventHandler<SVGSVGElement> = (e) => {
    (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const onPointerMove: React.PointerEventHandler<SVGSVGElement> = (e) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({ x: dragStartRef.current.panX + dx, y: dragStartRef.current.panY + dy });
  };

  const onPointerUp: React.PointerEventHandler<SVGSVGElement> = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  return (
    <section className='section-fullscreen relative overflow-hidden bg-background'>
      <div className='absolute inset-0 yir-lines-bg opacity-70' />
      <div className='absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0)_0%,rgba(0,0,0,0.55)_70%)]' />

      <div className='relative z-10 h-full w-full px-4 lg:px-8 pt-10 pb-10 flex flex-col'>
        <div ref={headerRef} className='max-w-6xl mx-auto flex-shrink-0'>
          <p className='absolute left-1 md:left-10 top-[31px] text-foreground/70 text-sm tracking-[0.25em] uppercase'>
            Interactive Timeline
          </p>
          <h2 className='text-foreground text-3xl md:text-4xl font-bold mt-2'>
            <TypewriterText
              text='Explore 301 events across the year'
              start={headerInView && !isLoading}
              delayMs={120}
              speedMs={42}
              varianceMs={14}
              punctuationPauseMs={220}
              className='absolute left-1 md:left-10 top-[75px]'
            />
          </h2>
        </div>

        <div className='mt-8 flex-1 min-h-0 w-full relative overflow-hidden touch-none'>
          <div ref={containerRef} className='absolute inset-0'>
            <motion.svg
              className={`yir-physics-svg ${isDragging ? 'is-dragging' : ''}`}
              role='img'
              aria-label='Physics view of events across the year'
              viewBox={`0 0 ${Math.max(1, size.w)} ${Math.max(1, size.h)}`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              animate={{ opacity: isLoading ? 0.35 : 1 }}
              transition={{ duration: 0.4 }}
            >
              <defs>
                <filter id='yirGlow' x='-20%' y='-20%' width='140%' height='140%'>
                  <feGaussianBlur stdDeviation='1.25' result='blur' />
                  <feMerge>
                    <feMergeNode in='blur' />
                    <feMergeNode in='SourceGraphic' />
                  </feMerge>
                </filter>
              </defs>
              <motion.g
                animate={{ x: pan.x, y: pan.y }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              >
                {bubbles.map((b) => {
                  const stroke =
                    b.tone === 'accent'
                      ? 'rgba(249,115,22,0.35)'
                      : 'rgba(237,236,236,0.22)';
                  const fill =
                    b.tone === 'accent'
                      ? 'rgba(249,115,22,0.14)'
                      : 'rgba(237,236,236,0.08)';

                  return (
                    <g key={b.id} filter='url(#yirGlow)'>
                      <title>{b.title}</title>
                      <circle
                        cx={b.x}
                        cy={b.y}
                        r={b.r}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={1}
                      />
                    </g>
                  );
                })}
              </motion.g>
            </motion.svg>
          </div>
        </div>
      </div>
    </section>
  );
}

