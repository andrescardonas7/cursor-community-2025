'use client';

import { useEffect } from 'react';

import { ActiveTimeSection } from '@/components/sections/ActiveTimeSection';
import { EventTypeTimelineSection } from '@/components/sections/EventTypeTimelineSection';
import { FooterSection } from '@/components/sections/FooterSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { ImpactGlobeSection } from '@/components/sections/ImpactGlobeSection';
import { PhysicsEventsSection } from '@/components/sections/PhysicsEventsSection';
import { StatsSection } from '@/components/sections/StatsSection';
import { SummaryCardSection } from '@/components/sections/SummaryCardSection';
import { NavigationOverlay } from '@/components/ui/NavigationOverlay';

export default function YearInReview() {
  useEffect(() => {
    // Smooth scroll polyfill for older browsers
    if (typeof window !== 'undefined') {
      document.documentElement.style.scrollBehavior = 'smooth';
    }
  }, []);

  return (
    <main className="min-h-screen bg-background">
      {/* Hero with timeline */}
      <section id="hero">
        <HeroSection />
      </section>

      {/* Physics-style exploration (SVG) */}
      <section id="physics-events">
        <PhysicsEventsSection />
      </section>

      {/* Big numbers stats */}
      <section id="stats">
        <StatsSection />
      </section>

      {/* Event types over time (model-timeline style) */}
      <section id="event-timeline">
        <EventTypeTimelineSection />
      </section>

      {/* Peak activity (month/day) */}
      <section id="active-time">
        <ActiveTimeSection />
      </section>

      {/* Global Impact 3D Globe */}
      <section id="impact-globe">
        <ImpactGlobeSection />
      </section>

      {/* Summary card (download/copy) */}
      <section id="summary-card">
        <SummaryCardSection />
      </section>

      {/* Footer with CTA */}
      <section id="footer">
        <FooterSection />
      </section>

      {/* Global navigation overlay */}
      <NavigationOverlay />
    </main>
  );
}
