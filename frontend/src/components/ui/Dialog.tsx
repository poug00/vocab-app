import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './Button';
import { X, AlertCircle, HelpCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: React.ReactNode;
  variant?: 'danger' | 'warning' | 'success' | 'info';
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  isLoading?: boolean;
}

export const Dialog = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  variant = 'info',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  isLoading
}: DialogProps) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const icons = {
    danger: <AlertCircle className="w-10 h-10 text-feminine" />,
    warning: <AlertCircle className="w-10 h-10 text-accent" />,
    success: <CheckCircle2 className="w-10 h-10 text-neuter" />,
    info: <HelpCircle className="w-10 h-10 text-masculine" />,
  };

  const buttonVariants = {
    danger: 'danger',
    warning: 'primary',
    success: 'success',
    info: 'primary',
  } as const;

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 40 }}
            className="relative bg-white dark:bg-slate-900 rounded-[40px] overflow-hidden w-full max-w-md shadow-2xl border border-white/5"
          >
            <div className="p-8 sm:p-10">
              <div className="flex flex-col items-center text-center">
                <div className="mb-6 p-4 rounded-[24px] bg-slate-50 dark:bg-white/5">
                  {icons[variant]}
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">
                  {title}
                </h3>
                {description && (
                  <p className="text-slate-500 font-medium text-sm leading-relaxed mb-8">
                    {description}
                  </p>
                )}
                
                {children}

                <div className="flex gap-4 w-full mt-8">
                  <Button
                    variant="secondary"
                    onClick={onClose}
                    className="flex-1 rounded-2xl py-4"
                  >
                    {cancelLabel}
                  </Button>
                  <Button
                    variant={buttonVariants[variant]}
                    onClick={onConfirm}
                    isLoading={isLoading}
                    className="flex-[2] rounded-2xl py-4"
                  >
                    {confirmLabel}
                  </Button>
                </div>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-50 dark:hover:bg-white/5 transition-colors text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (!mounted) return null;

  return createPortal(modalContent, document.body);
};

