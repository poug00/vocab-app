'use client';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { motion } from 'framer-motion';
import { Book, Clock, GraduationCap, ChevronRight, Edit2, Trash2 } from 'lucide-react';
import { memo, useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';

interface FolderCardProps {
  folder: {
    id: string;
    name: string;
    word_count: number;
    learned_count: number;
    due_count: number;
  };
  onRename?: (newName: string) => void;
  onDelete?: () => void;
}

export const FolderCard = memo(({ folder, onRename, onDelete }: FolderCardProps) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [newName, setNewName] = useState(folder.name);

  const learnedPercentage = Math.round((folder.learned_count / (folder.word_count || 1)) * 100);
  const hasDueItems = folder.due_count > 0;

  const handleRenameTrigger = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setNewName(folder.name);
    setShowRenameModal(true);
  };

  const handleConfirmRename = () => {
    if (newName.trim() && newName.trim() !== folder.name) {
      onRename?.(newName.trim());
    }
    setShowRenameModal(false);
  };

  const handleDeleteTrigger = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowDeleteConfirm(true);
  };

  return (
    <>
      <Link href={`/folders/${folder.id}`} className="block h-full group focus:outline-none focus-visible:ring-4 focus-visible:ring-masculine rounded-[32px] transition-all">
        <motion.div
          whileHover={{ y: -8, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="h-full"
        >
          <Card className="relative overflow-hidden h-full flex flex-col p-8 border-2 border-transparent group-hover:border-masculine/10 transition-all shadow-lg bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-800/50">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-masculine/10 rounded-full blur-3xl group-hover:bg-masculine/20 transition-colors" />
            
            <div className="flex justify-between items-start mb-8 relative z-10">
              <div className="flex gap-2">
                <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl shadow-sm border border-slate-100 dark:border-white/5 group-hover:text-masculine transition-colors">
                  <Book className="w-5 h-5" />
                </div>
                <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={handleRenameTrigger}
                    className="p-3 text-slate-400 hover:text-masculine transition-colors"
                    title="Umbenennen"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={handleDeleteTrigger}
                    className="p-3 text-slate-400 hover:text-feminine transition-colors"
                    title="Löschen"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-3xl font-black text-slate-200 group-hover:text-masculine/20 transition-colors tabular-nums dark:text-white/5 dark:group-hover:text-masculine/20">
                  {learnedPercentage}%
                </span>
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-tighter -mt-1 group-hover:text-masculine transition-colors">
                  Gelernt
                </span>
              </div>
            </div>
            
            <div className="h-[64px] mb-8 overflow-hidden">
              <h2 className="text-2xl font-black text-slate-900 group-hover:text-masculine transition-colors dark:text-white dark:group-hover:text-masculine line-clamp-2 leading-tight">
                {folder.name}
              </h2>
            </div>

            
            <div className="grid grid-cols-2 gap-4 mt-auto relative z-10">
              <div className="bg-slate-50/80 dark:bg-white/5 p-4 rounded-2xl border border-slate-100/50 dark:border-white/5 transition-colors group-hover:bg-white dark:group-hover:bg-masculine/10">
                <div className="flex items-center gap-2 mb-2 text-slate-400 group-hover:text-masculine transition-colors">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Gesamt</span>
                </div>
                <p className="text-xl font-black text-slate-900 dark:text-slate-100 tabular-nums">{folder.word_count}</p>
              </div>

              <div className={`p-4 rounded-2xl border transition-all ${
                hasDueItems 
                  ? 'bg-accent/10 border-accent/20' 
                  : 'bg-slate-50/80 border-slate-100/50 dark:bg-white/5 dark:border-white/5 group-hover:bg-white dark:group-hover:bg-slate-700/50'
              }`}>
                <div className={`flex items-center gap-2 mb-2 ${hasDueItems ? 'text-accent' : 'text-slate-400'}`}>
                  <Clock className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Fällig</span>
                </div>
                <p className={`text-xl font-black tabular-nums ${hasDueItems ? 'text-accent' : 'text-slate-900 dark:text-slate-100'}`}>
                  {folder.due_count}
                </p>
              </div>
            </div>

            <div className="mt-8 space-y-3 relative z-10">
              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                <span>Fortschritt</span>
                <span className="group-hover:text-masculine transition-colors flex items-center gap-1">
                  Details <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
              <ProgressBar 
                value={learnedPercentage} 
                color={learnedPercentage === 100 ? 'bg-neuter' : 'bg-masculine'}
                showGlow={learnedPercentage === 100}
              />
            </div>
          </Card>
        </motion.div>
      </Link>

      <Dialog 
        isOpen={showRenameModal}
        onClose={() => setShowRenameModal(false)}
        title="Sammlung umbenennen"
        confirmLabel="Speichern"
        variant="info"
        onConfirm={handleConfirmRename}
      >
        <div className="w-full text-left">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Neuer Name</label>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-full border-2 border-slate-100 bg-slate-50 p-4 rounded-2xl text-slate-900 dark:text-white dark:bg-slate-800 dark:border-white/5 outline-none focus:border-masculine transition-all font-bold"
            autoFocus
          />
        </div>
      </Dialog>

      <Dialog 
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        title="Ordner löschen?"
        description={`Möchtest du den Ordner "${folder.name}" wirklich löschen? Alle Vokabeln darin gehen unwiderruflich verloren.`}
        variant="danger"
        confirmLabel="Löschen bestätigen"
        onConfirm={() => {
          onDelete?.();
          setShowDeleteConfirm(false);
        }}
      />
    </>
  );
});

FolderCard.displayName = 'FolderCard';
