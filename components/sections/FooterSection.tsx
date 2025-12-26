'use client';

import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { stats } from '@/lib/data';

export function FooterSection() {
  return (
    <section className="relative py-20 px-4 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-accent-purple/10 via-transparent to-transparent" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-accent-cyan/5 rounded-full blur-[120px]" />

      <div className="max-w-4xl mx-auto relative z-10">
        <ScrollReveal>
          <div className="text-center mb-12">
            <motion.div
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-foreground/10 text-foreground mb-6"
            >
              <Heart className="w-4 h-4" />
              <span>Thank You</span>
            </motion.div>

            <h2 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="text-foreground">See You in 2026</span>
            </h2>

            <p className="text-foreground/60 text-lg max-w-2xl mx-auto mb-8">
              From {stats.uniqueCities}+ cities across {stats.uniqueCountries}+ countries,
              you made 2025 an incredible year for the Cursor community.
              Let&apos;s make 2026 even bigger.
            </p>
          </div>
        </ScrollReveal>

        {/* Credits */}
        <ScrollReveal delay={0.4}>
          <div className="text-center text-foreground/40 text-sm">
            <p className="mb-2">
              Made with{' '}
              <Heart className="w-3 h-3 inline text-foreground" />{' '}
              by the Cursor Community
            </p>
            <p>
              Data from {stats.totalEvents} events organized by community ambassadors worldwide
            </p>
          </div>
        </ScrollReveal>

        {/* Decorative elements */}
        <div className="absolute bottom-10 left-10 w-2 h-2 rounded-full bg-accent-cyan animate-pulse" />
        <div className="absolute top-20 right-10 w-2 h-2 rounded-full bg-accent-pink animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
    </section>
  );
}
