import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
}

export const Card = ({ children, className, hoverable = false }: CardProps) => {
  return (
    <div className={cn(
      'bg-white rounded-[32px] border border-slate-100 shadow-sm p-6 dark:bg-slate-900 dark:border-white/5 dark:shadow-2xl',
      hoverable && 'hover:shadow-md hover:border-slate-200 transition-all cursor-pointer group dark:hover:bg-white/5',
      className
    )}>
      {children}
    </div>
  );
};
