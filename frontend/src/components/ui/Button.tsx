import React from 'react';
import { cn } from '@/lib/utils';
import { RotateCw } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {
    const variants = {
      primary: 'bg-masculine text-white hover:bg-masculine/90 shadow-lg shadow-masculine/20 active:scale-[0.98] transition-all',
      secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200 active:scale-[0.98] transition-all',
      outline: 'bg-transparent border-2 border-slate-200 text-slate-900 dark:text-white hover:border-masculine hover:bg-masculine/5 active:scale-[0.98] transition-all',
      ghost: 'bg-transparent text-slate-500 hover:text-masculine hover:bg-masculine/10 transition-all active:scale-[0.98]',
      danger: 'bg-feminine text-white hover:bg-feminine/90 shadow-lg shadow-feminine/20 active:scale-[0.98] transition-all',
      success: 'bg-neuter text-white hover:bg-neuter/90 shadow-lg shadow-neuter/20 active:scale-[0.98] transition-all',
    };

    const sizes = {
      sm: 'px-4 py-2 text-xs rounded-xl',
      md: 'px-6 py-3 text-sm rounded-2xl',
      lg: 'px-8 py-4 text-base rounded-[20px]',
      xl: 'px-10 py-5 text-lg rounded-[28px]',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center gap-3 font-black uppercase tracking-widest leading-none disabled:opacity-30 disabled:cursor-not-allowed',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {isLoading && <RotateCw className="w-5 h-5 animate-spin" />}
        {!isLoading && children}
      </button>
    );
  }
);

Button.displayName = 'Button';
