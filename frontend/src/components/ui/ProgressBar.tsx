import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number; // 0 to 100
  className?: string;
  color?: string;
  showGlow?: boolean;
}

export const ProgressBar = ({ value, className, color = 'bg-indigo-600', showGlow = false }: ProgressBarProps) => {
  return (
    <div className={cn('h-1.5 w-full bg-slate-100 rounded-full overflow-hidden dark:bg-slate-800', className)}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(value, 100)}%` }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={cn(
          'h-full transition-all duration-500',
          color,
          showGlow && `shadow-[0_0_15px_rgba(16,185,129,0.5)]` // Default glow for emerald, adjust if needed
        )}
      />
    </div>
  );
};
