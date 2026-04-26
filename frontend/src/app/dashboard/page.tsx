'use client';

import { useState, useCallback, useMemo } from 'react';
import { useFolders } from '@/hooks/useFolders';
import { useRouter } from 'next/navigation';
import { FolderCard } from '@/components/folder/FolderCard';
import { CreateFolderModal } from '@/components/folder/CreateFolderModal';
import { Button } from '@/components/ui/Button';
import { LogOut, Plus, LayoutGrid, Sparkles, BarChart3, Folder as FolderIcon, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { StatsTab } from '@/components/dashboard/StatsTab';
import { cn } from '@/lib/utils';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0 },
};

export default function DashboardPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { logout, isLoggingOut } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'folders' | 'stats'>('folders');
  const { folders, isLoading, createFolder, deleteFolder, updateFolder } = useFolders();

  const handleCreateFolder = useCallback((name: string) => {
    createFolder.mutate(name, {
      onSuccess: () => setShowModal(false)
    });
  }, [createFolder]);

  const folderList = useMemo(() => folders || [], [folders]);

  if (isLoading && folderList.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#020617]">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="w-12 h-12 border-4 border-masculine/10 rounded-full" />
            <div className="absolute top-0 left-0 w-12 h-12 border-4 border-masculine border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-slate-500 font-black uppercase tracking-[0.2em] text-[10px] animate-pulse">Lade Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] selection:bg-masculine selection:text-white pb-32">
      {/* Logout Overlay */}
      <AnimatePresence>
        {isLoggingOut && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-xl flex flex-col items-center justify-center text-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-slate-900 border border-white/5 p-12 rounded-[48px] shadow-2xl max-w-sm w-full"
            >
              <div className="w-20 h-20 bg-masculine/10 rounded-[32px] flex items-center justify-center mx-auto mb-8 text-masculine">
                <Loader2 className="w-10 h-10 animate-spin" />
              </div>
              <h2 className="text-2xl font-black text-white mb-2 tracking-tight text-center">Auf Wiedersehen!</h2>
              <p className="text-slate-400 font-medium text-sm leading-relaxed">
                Du wirst sicher abgemeldet. Wir speichern deine Lernfortschritte.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="p-4 sm:p-8 max-w-7xl mx-auto space-y-12"
      >
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 bg-white/5 dark:bg-slate-900/50 backdrop-blur-xl p-6 rounded-[32px] border border-white/5 shadow-2xl">
          <div className="flex items-center gap-5">
            <motion.div 
              whileHover={{ scale: 1.05, rotate: 5 }}
              className="bg-masculine p-4 rounded-[24px] text-white shadow-xl shadow-masculine/20"
            >
              <LayoutGrid className="w-7 h-7" />
            </motion.div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2 tracking-tight">
                Dashboard
                <Sparkles className="w-5 h-5 text-accent animate-pulse" />
              </h1>
              <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest mt-1">
                {activeTab === 'folders' ? 'Deine Sammlungen' : 'Deine Statistiken'}
              </p>
            </div>
          </div>
          
          <div className="flex gap-4 w-full md:w-auto">
            <div className="flex bg-slate-100 dark:bg-white/5 p-1.5 rounded-2xl border border-white/5">
              <button
                onClick={() => setActiveTab('folders')}
                className={cn(
                  "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                  activeTab === 'folders' 
                    ? "bg-white dark:bg-slate-800 text-masculine shadow-xl shadow-masculine/5" 
                    : "text-slate-400 hover:text-slate-600"
                )}
              >
                <FolderIcon className="w-3.5 h-3.5" />
                Ordner
              </button>
              <button
                onClick={() => setActiveTab('stats')}
                className={cn(
                  "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                  activeTab === 'stats' 
                    ? "bg-white dark:bg-slate-800 text-masculine shadow-xl shadow-masculine/5" 
                    : "text-slate-400 hover:text-slate-600"
                )}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                Statistik
              </button>
            </div>
            <Button 
              onClick={logout}
              variant="ghost"
              size="lg"
              className="text-slate-400 hover:text-feminine hover:bg-feminine/5 px-4 ml-auto sm:ml-0 rounded-2xl"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </header>

        <div className="relative min-h-[400px]">
          <AnimatePresence initial={false}>
            {activeTab === 'folders' ? (
              <motion.div
                key="folders-tab"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="space-y-12"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                    Vokabel-Ordner
                    <span className="bg-masculine/10 text-masculine text-[10px] px-3 py-1 rounded-full">{folderList.length}</span>
                  </h2>
                  <Button 
                    onClick={() => setShowModal(true)}
                    variant="primary"
                    size="lg"
                    className="group rounded-2xl bg-masculine shadow-masculine/20"
                  >
                    <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" /> 
                    <span>Neuer Ordner</span>
                  </Button>
                </div>

                <div className="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {folderList.map((folder: any) => (
                    <motion.div
                      key={folder.id}
                      variants={itemVariants}
                      layout
                    >
                      <FolderCard 
                        folder={folder} 
                        onDelete={() => deleteFolder.mutate(folder.id)}
                        onRename={(newName) => updateFolder.mutate({ id: folder.id, name: newName })}
                      />
                    </motion.div>
                  ))}
                  
                  {folderList.length === 0 && !isLoading && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="col-span-full py-32 text-center bg-white/5 rounded-[64px] border-4 border-dashed border-white/5"
                    >
                      <div className="max-w-md mx-auto px-6">
                        <div className="bg-slate-900 w-24 h-24 rounded-[32px] flex items-center justify-center mx-auto mb-8 border border-white/10 shadow-2xl">
                          <Plus className="w-12 h-12 text-masculine/40" />
                        </div>
                        <h2 className="text-2xl font-black text-white mb-3 tracking-tight">Noch keine Ordner</h2>
                        <p className="text-slate-500 font-medium mb-10 leading-relaxed">
                          Erstelle deinen ersten Ordner, um mit dem Vokabellernen zu beginnen.
                        </p>
                        <Button onClick={() => setShowModal(true)} variant="primary" size="lg" className="rounded-2xl px-12 bg-masculine">
                          Jetzt starten
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="stats-tab"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.15 }}
              >
                <StatsTab />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <CreateFolderModal 
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onConfirm={handleCreateFolder}
          isLoading={createFolder.isPending}
        />
      </motion.div>
    </div>
  );
}
