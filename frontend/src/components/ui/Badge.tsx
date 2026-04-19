import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'blue' | 'rose' | 'emerald' | 'amber' | 'slate';
  className?: string;
}

export const Badge = ({ children, variant = 'slate', className }: BadgeProps) => {
  const variants = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-400/5 dark:text-blue-400 dark:border-blue-400/20',
    rose: 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-400/5 dark:text-rose-400 dark:border-rose-400/20',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-400/5 dark:text-emerald-400 dark:border-emerald-400/20',
    amber: 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-400/5 dark:text-amber-400 dark:border-amber-400/20',
    slate: 'bg-slate-50 text-slate-600 border-slate-100 dark:bg-slate-400/5 dark:text-slate-400 dark:border-slate-400/20',
  };

  return (
    <span className={cn(
      'px-2 py-0.5 rounded text-[10px] font-black uppercase border tracking-wider',
      variants[variant],
      className
    )}>
      {children}
    </span>
  );
};
