'use client';

import { useEffect, useMemo, useState } from 'react';

interface TypewriterTextProps {
  text: string;
  /** Start typing when true */
  start?: boolean;
  /** Milliseconds per character */
  speedMs?: number;
  /** Random variance added to each character delay (0..varianceMs) */
  varianceMs?: number;
  /** Extra pause after punctuation like . , ? ! (ms) */
  punctuationPauseMs?: number;
  /** Delay before starting (ms) */
  delayMs?: number;
  /** Show a blinking caret at the end */
  caret?: boolean;
  onComplete?: () => void;
  className?: string;
}

export function TypewriterText({
  text,
  start = true,
  speedMs = 34,
  varianceMs = 18,
  punctuationPauseMs = 220,
  delayMs = 0,
  caret = true,
  onComplete,
  className = '',
}: TypewriterTextProps) {
  const [visibleCount, setVisibleCount] = useState(0);

  const safeSpeedMs = useMemo(() => Math.max(8, speedMs), [speedMs]);
  const safeVarianceMs = useMemo(() => Math.max(0, varianceMs), [varianceMs]);
  const safePunctuationPauseMs = useMemo(
    () => Math.max(0, punctuationPauseMs),
    [punctuationPauseMs]
  );
  const safeDelayMs = useMemo(() => Math.max(0, delayMs), [delayMs]);

  useEffect(() => {
    if (!start) return;

    setVisibleCount(0);
    let cancelled = false;
    let timeoutId: number | null = null;

    const scheduleNext = (nextIndex: number) => {
      if (cancelled) return;
      setVisibleCount(nextIndex);

      if (nextIndex >= text.length) return;

      const nextChar = text[nextIndex] ?? '';
      const isPunctuation = /[.,!?]/.test(nextChar);
      const jitter = safeVarianceMs > 0 ? Math.floor(Math.random() * safeVarianceMs) : 0;
      const pause = isPunctuation ? safePunctuationPauseMs : 0;
      const delay = safeSpeedMs + jitter + pause;

      timeoutId = window.setTimeout(() => scheduleNext(nextIndex + 1), delay);
    };

    const startAt = window.setTimeout(() => scheduleNext(1), safeDelayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(startAt);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
    };
  }, [start, safeDelayMs, safePunctuationPauseMs, safeSpeedMs, safeVarianceMs, text]);

  const shown = text.slice(0, visibleCount);
  const done = visibleCount >= text.length;

  useEffect(() => {
    if (done && onComplete) {
      onComplete();
    }
  }, [done, onComplete]);

  return (
    <span className={className}>
      {shown}
      {caret && start && !done && (
        <span
          aria-hidden="true"
          className="inline-block w-[0.55ch] translate-y-[1px]"
          style={{
            opacity: 1,
            animation: 'caret-blink 1s steps(1) infinite',
          }}
        >
          ▍
        </span>
      )}
    </span>
  );
}

