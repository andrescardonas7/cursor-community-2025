'use client';

import { Calendar, Users, Globe, Clock, MapPin, Video } from 'lucide-react';
import type { ElementType } from 'react';
import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

import { CountUp } from '@/components/ui/CountUp';
import { TypewriterText } from '@/components/ui/TypewriterText';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { stats } from '@/lib/data';

interface StatItem {
  icon: ElementType;
  value: number;
  label: string;
  suffix: string;
}

const statItems: StatItem[] = [
  {
    icon: Calendar,
    value: stats.totalEvents,
    label: 'Community Events',
    suffix: '',
  },
  {
    icon: Users,
    value: stats.totalRegistered,
    label: 'Total Registered',
    suffix: '+',
  },
  {
    icon: Globe,
    value: stats.uniqueCountries,
    label: 'Countries',
    suffix: '+',
  },
  {
    icon: MapPin,
    value: stats.uniqueCities,
    label: 'Cities Worldwide',
    suffix: '+',
  },
  {
    icon: Clock,
    value: stats.totalHours,
    label: 'Hours of Community',
    suffix: '+',
  },
  {
    icon: Video,
    value: stats.inPersonEvents,
    label: 'In-Person Events',
    suffix: '',
  },
];

export function StatsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { once: true, margin: '-15% 0px' });

  return (
    <section
      ref={sectionRef}
      className="section-fullscreen relative py-10 px-4 overflow-hidden bg-background"
    >
      {/* Subtle background */}
      <div className="absolute inset-0 dot-grid-bg opacity-10" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0)_0%,rgba(0,0,0,0.5)_80%)]" />

      <div className="max-w-7xl mx-auto relative z-10 h-full w-full flex flex-col">
        {/* Header - left aligned like other sections */}
        <motion.div
          className="flex-shrink-0 mb-8"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <motion.p
            className="text-[#EDECEC]/60 text-sm tracking-[0.25em] uppercase"
            initial={{ x: -20, opacity: 0 }}
            animate={inView ? { x: 0, opacity: 1 } : { x: -20, opacity: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <TypewriterText
              text="THE NUMBERS"
              start={inView}
              speedMs={34}
              varianceMs={10}
              caret={false}
            />
          </motion.p>

          <motion.h2
            className="text-[#EDECEC] text-2xl md:text-4xl font-bold mt-2"
            initial={{ x: -30, opacity: 0 }}
            animate={inView ? { x: 0, opacity: 1 } : { x: -30, opacity: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <TypewriterText
              text="From meetups to hackathons, we came together."
              start={inView}
              delayMs={120}
              speedMs={42}
              varianceMs={14}
              punctuationPauseMs={220}
              caret={false}
            />
          </motion.h2>

          <motion.p
            className="text-[#EDECEC]/50 text-lg md:text-xl mt-2 max-w-2xl"
            initial={{ x: -25, opacity: 0 }}
            animate={inView ? { x: 0, opacity: 1 } : { x: -25, opacity: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <TypewriterText
              text="The Cursor community grew like never before in 2025."
              start={inView}
              delayMs={600}
              speedMs={38}
              varianceMs={12}
              punctuationPauseMs={240}
              caret={false}
            />
          </motion.p>
        </motion.div>

        {/* Stats Grid - clean 3x2 layout */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {statItems.map((stat, index) => (
            <ScrollReveal key={stat.label} delay={index * 0.08}>
              <div
                className="relative overflow-hidden rounded-2xl p-6 md:p-8 group transition-all duration-300 hover:scale-[1.02]"
                style={{
                  backgroundColor: 'rgba(38, 37, 30, 0.6)',
                  border: '1px solid rgba(237, 236, 236, 0.08)',
                }}
              >
                {/* Subtle glow on hover */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 0%, rgba(245, 78, 0, 0.08) 0%, transparent 60%)',
                  }}
                />

                {/* Icon */}
                <div
                  className="inline-flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-xl mb-4 transition-transform duration-300 group-hover:scale-110"
                  style={{
                    backgroundColor: 'rgba(245, 78, 0, 0.12)',
                  }}
                >
                  <stat.icon
                    className="w-5 h-5 md:w-6 md:h-6"
                    style={{ color: '#F54E00' }}
                  />
                </div>

                {/* Number */}
                <div
                  className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight"
                  style={{ color: '#F54E00' }}
                >
                  <CountUp end={stat.value} duration={2} suffix={stat.suffix} />
                </div>

                {/* Label */}
                <p
                  className="text-sm md:text-base mt-2"
                  style={{ color: 'rgba(237, 236, 236, 0.6)' }}
                >
                  {stat.label}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* Summary stat at bottom */}
        <ScrollReveal delay={0.5}>
          <div
            className="mt-8 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            style={{
              backgroundColor: 'rgba(38, 37, 30, 0.4)',
              border: '1px solid rgba(245, 78, 0, 0.2)',
            }}
          >
            <div>
              <p
                className="text-sm tracking-[0.2em] uppercase mb-1"
                style={{ color: 'rgba(237, 236, 236, 0.5)' }}
              >
                <TypewriterText
                  text="Your Year in Community"
                  start={inView}
                  delayMs={1200}
                  speedMs={32}
                  varianceMs={10}
                  caret={false}
                />
              </p>
              <p className="text-lg md:text-xl" style={{ color: '#EDECEC' }}>
                <TypewriterText
                  text="Together we built something incredible."
                  start={inView}
                  delayMs={1500}
                  speedMs={36}
                  varianceMs={12}
                  caret={false}
                />
              </p>
            </div>
            <div className="flex items-baseline gap-2">
              <span
                className="text-4xl md:text-5xl font-bold"
                style={{ color: '#F54E00' }}
              >
                <CountUp end={stats.totalRegistered} duration={2.5} />
              </span>
              <span
                className="text-lg"
                style={{ color: 'rgba(237, 236, 236, 0.6)' }}
              >
                people reached
              </span>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
