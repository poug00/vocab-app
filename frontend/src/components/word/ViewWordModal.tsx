'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookOpen, Quote, Info, Languages, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

interface ViewWordModalProps {
  word: any;
  isOpen: boolean;
  onClose: () => void;
}

export const ViewWordModal = ({ word, isOpen, onClose }: ViewWordModalProps) => {
  if (!word) return null;

  const labelClasses = "block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1";
  
  const getArticleBadgeVariant = (article: string) => {
    switch (article?.toLowerCase()) {
      case 'der': return 'blue';
      case 'die': return 'rose';
      case 'das': return 'emerald';
      default: return 'slate';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 40 }} 
            animate={{ opacity: 1, scale: 1, y: 0 }} 
            exit={{ opacity: 0, scale: 0.9, y: 40 }} 
            className="relative bg-white dark:bg-slate-900 rounded-[48px] w-full max-w-xl shadow-2xl border border-white/5 overflow-hidden flex flex-col"
          >
            <div className="p-8 sm:p-12 overflow-y-auto">
              <div className="flex justify-between items-start mb-10">
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <Badge variant={getArticleBadgeVariant(word.article)} className="px-4 py-1 rounded-full">
                      {word.article || 'Vokabel'}
                    </Badge>
                    <Badge variant="slate" className="px-4 py-1 rounded-full opacity-60">
                      {word.part_of_speech}
                    </Badge>
                  </div>
                  <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">{word.german}</h3>
                  {word.plural && <p className="text-accent font-black text-xl">pl: {word.plural}</p>}
                </div>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-400"><X className="w-6 h-6" /></button>
              </div>

              <div className="space-y-10">
                {/* Translations */}
                <div>
                  <label className={labelClasses}>Übersetzungen</label>
                  <div className="flex flex-wrap gap-2">
                    {word.translations?.map((t: any, i: number) => (
                      <span key={i} className="bg-masculine/10 text-masculine px-5 py-2 rounded-2xl font-bold text-lg border border-masculine/20">
                        {t.translation}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Verb Forms */}
                {(word.praeteritum || word.perfekt) && (
                  <div className="grid grid-cols-2 gap-4">
                    {word.praeteritum && (
                      <div className="p-5 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5">
                        <p className={labelClasses}>Präteritum</p>
                        <p className="font-black text-slate-900 dark:text-white text-lg">{word.praeteritum}</p>
                      </div>
                    )}
                    {word.perfekt && (
                      <div className="p-5 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5">
                        <p className={labelClasses}>Perfekt</p>
                        <p className="font-black text-slate-900 dark:text-white text-lg">{word.perfekt}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Example */}
                {word.example && (
                  <div>
                    <label className={labelClasses}>Beispielsatz</label>
                    <div className="p-6 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5 italic text-lg leading-relaxed text-slate-700 dark:text-slate-200">
                      "{word.example}"
                    </div>
                  </div>
                )}

                {/* Note */}
                {word.note && (
                  <div>
                    <label className={labelClasses}>Notiz</label>
                    <p className="px-2 text-slate-500 font-medium">{word.note}</p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="p-8 bg-slate-50 dark:bg-white/5 border-t border-slate-100 dark:border-white/5 flex justify-end">
               <button 
                onClick={onClose}
                className="px-8 py-3 rounded-2xl font-black uppercase text-xs tracking-widest bg-masculine text-white shadow-xl shadow-masculine/20 hover:scale-105 active:scale-95 transition-all"
               >
                 Schließen
               </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
