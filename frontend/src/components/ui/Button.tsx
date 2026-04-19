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
      primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-100/20 active:scale-95 transition-all',
      secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200 active:scale-95 transition-all',
      outline: 'bg-transparent border-2 border-slate-200 text-slate-900 hover:bg-slate-50 hover:border-slate-300 active:scale-95 transition-all',
      ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 transition-all',
      danger: 'bg-rose-500 text-white hover:bg-rose-600 shadow-md shadow-rose-100/20 active:scale-95 transition-all',
      success: 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-md shadow-emerald-100/20 active:scale-95 transition-all',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-xs rounded-lg',
      md: 'px-4 py-2 text-sm rounded-xl',
      lg: 'px-6 py-3 text-base rounded-2xl',
      xl: 'px-8 py-4 text-lg rounded-[24px]',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center gap-2 font-black disabled:opacity-50 disabled:cursor-not-allowed',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {isLoading && <RotateCw className="w-4 h-4 animate-spin" />}
        {!isLoading && children}
      </button>
    );
  }
);

Button.displayName = 'Button';
