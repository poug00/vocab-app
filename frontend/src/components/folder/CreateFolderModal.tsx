import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { X, FolderPlus, Info } from 'lucide-react';

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (name: string) => void;
  isLoading: boolean;
}

export const CreateFolderModal = ({ isOpen, onClose, onConfirm, isLoading }: CreateFolderModalProps) => {
  const [name, setName] = useState('');

  const handleSubmit = useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
    if (name.trim() && !isLoading) {
      onConfirm(name);
      setName('');
    }
  }, [name, isLoading, onConfirm]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 40 }}
            className="relative bg-white dark:bg-slate-900 rounded-[48px] overflow-hidden w-full max-w-lg shadow-2xl border border-slate-100 dark:border-white/5"
          >
            {/* Header with Background Accent */}
            <div className="bg-slate-50 dark:bg-white/5 px-10 py-10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-3xl" />
              
              <button 
                onClick={onClose}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-white dark:hover:bg-slate-800 transition-colors text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-6 relative z-10">
                <div className="bg-indigo-600 p-5 rounded-[24px] text-white shadow-xl shadow-indigo-200 dark:shadow-none">
                  <FolderPlus className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-3xl font-black text-slate-900 dark:text-white">Neuer Ordner</h3>
                  <p className="text-slate-500 font-medium text-sm">Organisiere deine Vokabeln</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-10 space-y-8">
              <div className="space-y-4">
                <label className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 ml-1">
                  Ordnername
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="z.B. Spanisch Grundwortschatz"
                  className="w-full border-2 border-slate-100 bg-slate-50 p-6 rounded-[24px] text-slate-900 dark:text-white dark:bg-slate-800/50 dark:border-white/5 outline-none focus:border-indigo-600 focus:ring-8 focus:ring-indigo-100 dark:focus:ring-indigo-500/10 transition-all placeholder:text-slate-300 font-bold text-lg"
                  autoFocus
                />
                <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 ml-1">
                  <Info className="w-3.5 h-3.5" />
                  <p className="text-[10px] font-bold">Verwende kurze, aussagekräftige Namen für deine Ordner.</p>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <Button 
                  type="button"
                  variant="ghost" 
                  onClick={onClose} 
                  className="flex-1 py-4 text-slate-400 hover:text-slate-600"
                >
                  Abbrechen
                </Button>
                <Button 
                  type="submit"
                  variant="primary" 
                  isLoading={isLoading}
                  disabled={!name.trim()}
                  className="flex-[2] py-4 rounded-[20px] shadow-xl shadow-indigo-100 dark:shadow-none"
                >
                  Ordner erstellen
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
