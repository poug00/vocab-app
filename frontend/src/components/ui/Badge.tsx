import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'blue' | 'rose' | 'emerald' | 'amber' | 'slate';
  className?: string;
}

export const Badge = ({ children, variant = 'slate', className }: BadgeProps) => {
  const variants = {
    blue: 'bg-masculine/10 text-masculine border-masculine/20',
    rose: 'bg-feminine/10 text-feminine border-feminine/20',
    emerald: 'bg-neuter/10 text-neuter border-neuter/20',
    amber: 'bg-accent/10 text-accent border-accent/20',
    slate: 'bg-surface/10 text-slate-500 border-surface/20',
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
