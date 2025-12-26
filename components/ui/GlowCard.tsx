'use client';

import { motion } from 'framer-motion';
import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface GlowCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: 'cyan' | 'purple' | 'pink' | 'green' | 'orange';
}

const glowColors = {
  cyan: 'hover:shadow-[0_0_30px_rgba(0,212,255,0.3)]',
  purple: 'hover:shadow-[0_0_30px_rgba(168,85,247,0.3)]',
  pink: 'hover:shadow-[0_0_30px_rgba(236,72,153,0.3)]',
  green: 'hover:shadow-[0_0_30px_rgba(34,197,94,0.3)]',
  orange: 'hover:shadow-[0_0_30px_rgba(249,115,22,0.3)]',
};

export function GlowCard({
  children,
  className = '',
  glowColor = 'cyan',
}: GlowCardProps) {
  return (
    <motion.div
      className={cn(
        'glass-card p-6 transition-all duration-300',
        glowColors[glowColor],
        className
      )}
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      {children}
    </motion.div>
  );
}
