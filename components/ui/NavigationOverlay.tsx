'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface Section {
  id: string;
  label: string;
}

const SECTIONS: Section[] = [
  { id: 'hero', label: 'Your Year in Community' },
  { id: 'physics-events', label: 'Event Exploration' },
  { id: 'stats', label: 'The Numbers' },
  { id: 'event-timeline', label: 'Event Types' },
  { id: 'active-time', label: 'Peak Activity' },
  { id: 'impact-globe', label: 'Global Impact' },
  { id: 'summary-card', label: 'Your Summary' },
  { id: 'footer', label: 'Thank You' },
];

export function NavigationOverlay() {
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const isScrollingRef = useRef(false);

  const updateCurrentSection = useCallback(() => {
    const scrollPosition = window.scrollY + window.innerHeight / 2;

    for (let i = SECTIONS.length - 1; i >= 0; i--) {
      const section = document.getElementById(SECTIONS[i].id);
      if (section && section.offsetTop <= scrollPosition) {
        setCurrentSectionIndex(i);
        break;
      }
    }

    // Hide on last section (footer)
    const lastSection = document.getElementById(
      SECTIONS[SECTIONS.length - 1].id
    );
    if (lastSection) {
      const lastSectionTop = lastSection.offsetTop;
      const lastSectionBottom = lastSectionTop + lastSection.offsetHeight;
      const viewportBottom = window.scrollY + window.innerHeight;

      // Hide when we're at the very bottom of the page
      setIsVisible(viewportBottom < lastSectionBottom - 100);
    }
  }, []);

  const scrollToSection = useCallback((index: number) => {
    if (isScrollingRef.current) return;

    const clampedIndex = Math.max(0, Math.min(index, SECTIONS.length - 1));
    const targetSection = document.getElementById(SECTIONS[clampedIndex].id);

    if (targetSection) {
      isScrollingRef.current = true;
      targetSection.scrollIntoView({ behavior: 'smooth' });

      // Reset scrolling flag after animation completes
      setTimeout(() => {
        isScrollingRef.current = false;
      }, 800);
    }
  }, []);

  const scrollToNextSection = useCallback(() => {
    scrollToSection(currentSectionIndex + 1);
  }, [currentSectionIndex, scrollToSection]);

  const scrollToPrevSection = useCallback(() => {
    scrollToSection(currentSectionIndex - 1);
  }, [currentSectionIndex, scrollToSection]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't handle if user is typing in an input or textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      // Arrow Down or Space -> Next section
      if (e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        scrollToNextSection();
      }

      // Arrow Up -> Previous section
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        scrollToPrevSection();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scrollToNextSection, scrollToPrevSection]);

  useEffect(() => {
    updateCurrentSection();
    window.addEventListener('scroll', updateCurrentSection, { passive: true });
    window.addEventListener('resize', updateCurrentSection, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateCurrentSection);
      window.removeEventListener('resize', updateCurrentSection);
    };
  }, [updateCurrentSection]);

  const currentLabel =
    SECTIONS[currentSectionIndex]?.label ?? 'Your Year in Community';
  const nextLabel = SECTIONS[currentSectionIndex + 1]?.label;
  const canGoDown = currentSectionIndex < SECTIONS.length - 1;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          onClick={scrollToNextSection}
          disabled={!canGoDown}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.4, ease: [0.25, 0.4, 0.25, 1] }}
          className="navigation-hint-overlay"
          aria-label={nextLabel ? `Scroll to ${nextLabel}` : 'Scroll down'}
        >
          <span className="navigation-hint-overlay__button flex items-center gap-2">
            <span className="flex flex-col items-start">
              <span className="text-foreground/50 text-[10px] uppercase tracking-wider">
                {canGoDown ? 'Next' : 'Current'}
              </span>
              <motion.span
                key={nextLabel ?? currentLabel}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {nextLabel ?? currentLabel}
              </motion.span>
            </span>
            {canGoDown && (
              <motion.span
                animate={{ y: [0, 4, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                <ChevronDown className="w-4 h-4" />
              </motion.span>
            )}
          </span>

          {/* Keyboard hint */}
          <span className="navigation-hint-overlay__keyboard-hint">
            <span>↑</span>
            <span>↓</span>
            <span>Space</span>
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
