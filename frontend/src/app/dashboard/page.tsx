'use client';

import { useState, useCallback } from 'react';
import { useFolders } from '@/hooks/useFolders';
import { useRouter } from 'next/navigation';
import { FolderCard } from '@/components/folder/FolderCard';
import { CreateFolderModal } from '@/components/folder/CreateFolderModal';
import { Button } from '@/components/ui/Button';
import { LogOut, Plus, LayoutGrid, Sparkles, BarChart3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { StatsTab } from '@/components/dashboard/StatsTab';
import { cn } from '@/lib/utils';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function DashboardPage() {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'folders' | 'stats'>('folders');
  const { folders, isLoading, createFolder, deleteFolder, updateFolder } = useFolders();

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    router.push('/login');
  }, [router]);

  const handleCreateFolder = useCallback((name: string) => {
    createFolder.mutate(name, {
      onSuccess: () => setShowModal(false)
    });
  }, [createFolder]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center" role="status" aria-label="Lade Dashboard">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-indigo-100 dark:border-white/5 rounded-full" />
            <div className="absolute top-0 left-0 w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-slate-400 font-bold animate-pulse tracking-wide">Daten werden geladen...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="p-4 sm:p-8 max-w-7xl mx-auto space-y-12"
    >
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl p-6 rounded-[32px] border border-slate-100 dark:border-white/5 shadow-sm">
        <div className="flex items-center gap-5">
          <motion.div 
            whileHover={{ scale: 1.05, rotate: 5 }}
            className="bg-indigo-600 p-4 rounded-[24px] text-white shadow-xl shadow-indigo-500/20"
          >
            <LayoutGrid className="w-7 h-7" />
          </motion.div>
          <div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              Willkommen zurück
              <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
            </h1>
            <p className="text-slate-500 font-medium text-sm mt-1">
              Verfolge deinen Fortschritt und lerne neue Wörter
            </p>
          </div>
        </div>
        
        <div className="flex gap-4 w-full md:w-auto">
          <div className="flex bg-slate-100 dark:bg-white/5 p-1.5 rounded-2xl">
            <button
              onClick={() => setActiveTab('folders')}
              className={cn(
                "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                activeTab === 'folders' 
                  ? "bg-white dark:bg-slate-800 text-indigo-600 shadow-sm" 
                  : "text-slate-400 hover:text-slate-600"
              )}
            >
              Ordner
            </button>
            <button
              onClick={() => setActiveTab('stats')}
              className={cn(
                "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                activeTab === 'stats' 
                  ? "bg-white dark:bg-slate-800 text-indigo-600 shadow-sm" 
                  : "text-slate-400 hover:text-slate-600"
              )}
            >
              Statistik
            </button>
          </div>
          <Button 
            onClick={handleLogout}
            variant="ghost"
            size="lg"
            className="text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 px-4 ml-auto sm:ml-0"
            aria-label="Abmelden"
          >
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {activeTab === 'folders' ? (
          <motion.div
            key="folders"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="space-y-12"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Meine Sammlungen</h2>
              <Button 
                onClick={() => setShowModal(true)}
                variant="primary"
                size="lg"
                className="group rounded-2xl"
              >
                <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" /> 
                <span>Neuer Ordner</span>
              </Button>
            </div>

            <motion.div 
              layout
              className="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              <AnimatePresence mode="popLayout">
                {folders?.map((folder: any) => (
                  <motion.div
                    key={folder.id}
                    variants={itemVariants}
                    layout
                    exit={{ opacity: 0, scale: 0.9 }}
                  >
                    <FolderCard 
                      folder={folder} 
                      onDelete={() => deleteFolder.mutate(folder.id)}
                      onRename={(newName) => updateFolder.mutate({ id: folder.id, name: newName })}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {folders?.length === 0 && (
                <motion.div 
                  variants={itemVariants}
                  className="col-span-full py-32 text-center bg-slate-50 dark:bg-slate-900/40 rounded-[64px] border-4 border-dashed border-slate-200 dark:border-white/5"
                >
                  <div className="max-w-md mx-auto px-6">
                    <div className="bg-white dark:bg-slate-800 w-24 h-24 rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-slate-200 dark:shadow-none border border-slate-100 dark:border-white/5">
                      <Plus className="w-12 h-12 text-indigo-400" />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-3">Noch keine Ordner</h2>
                    <p className="text-slate-500 font-medium mb-10 leading-relaxed">
                      Erstelle deinen ersten Ordner, um mit dem Vokabellernen zu beginnen.
                    </p>
                    <Button onClick={() => setShowModal(true)} variant="primary" size="lg" className="rounded-2xl px-10">
                      Jetzt starten
                    </Button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="stats"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            <StatsTab />
          </motion.div>
        )}
      </AnimatePresence>

      <CreateFolderModal 
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleCreateFolder}
        isLoading={createFolder.isPending}
      />
    </motion.div>
  );
}
