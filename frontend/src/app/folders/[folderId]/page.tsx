'use client';
import { use, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import Link from 'next/link';
import { ChevronLeft, Play, Plus, BookOpen, Download, Settings2, Trash2, Edit3, Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FolderStats } from '@/components/folder/FolderStats';
import { WordTable } from '@/components/word/WordTable';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { useRouter } from 'next/navigation';
import { ImportWordsModal } from '@/components/word/ImportWordsModal';

export default function FolderDetailsPage({ params }: { params: Promise<{ folderId: string }> }) {
  const { folderId } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const { data: folder, isLoading, error, refetch } = useQuery({
    queryKey: ['folder', folderId],
    queryFn: async () => {
      const res = await api.get(`/folders/${folderId}`);
      return res.data;
    }
  });

  const deleteFolderMutation = useMutation({
    mutationFn: async () => api.delete(`/folders/${folderId}`),
    onSuccess: () => router.push('/dashboard')
  });

  const renameFolderMutation = useMutation({
    mutationFn: async (newName: string) => api.put(`/folders/${folderId}`, { name: newName }),
    onSuccess: () => refetch()
  });

  const handleExport = async () => {
    try {
      const res = await api.get(`/folders/${folderId}/export`);
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${folder.name.toLowerCase().replace(/\s+/g, '-')}-export.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed', err);
    }
  };

  const handleRename = () => {
    const newName = prompt('Neuer Name für den Ordner:', folder.name);
    if (newName && newName.trim() !== folder.name) {
      renameFolderMutation.mutate(newName.trim());
    }
  };

  const handleDelete = () => {
    if (confirm('Bist du sicher, dass du diesen gesamten Ordner löschen möchtest? Alle Vokabeln darin gehen verloren.')) {
      deleteFolderMutation.mutate();
    }
  };

  if (isLoading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 font-bold animate-pulse">Wörter werden geladen...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center">
      <div className="bg-rose-50 text-rose-500 p-8 rounded-[40px] border border-rose-100 max-w-md">
        <p className="font-black text-2xl mb-4">Upps! Ordner nicht gefunden</p>
        <p className="text-rose-400 font-medium mb-8">Der Ordner existiert entweder nicht oder du hast keine Zugriffsberechtigung.</p>
        <Button variant="primary" onClick={() => window.location.href = '/dashboard'}>
          Zurück zum Dashboard
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen p-4 sm:p-8 selection:bg-indigo-500 selection:text-white">
      <div className="max-w-6xl mx-auto">
        <Breadcrumbs items={[{ label: folder.name }]} />
        
        <header className="flex flex-col gap-10 mb-16">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-10 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl p-8 sm:p-12 rounded-[48px] border border-slate-100 dark:border-white/5 shadow-2xl shadow-indigo-100/20 dark:shadow-none">
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="bg-indigo-600 p-4 rounded-[24px] text-white shadow-xl shadow-indigo-200 dark:shadow-none">
                  <BookOpen className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <span className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px]">Vokabel-Ordner</span>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold text-xs">Aktiv</span>
                  </div>
                </div>
              </div>
              <div>
                <h1 className="text-4xl sm:text-6xl font-black text-slate-900 dark:text-white leading-none tracking-tighter mb-4">{folder.name}</h1>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={handleRename} className="text-slate-400 hover:text-indigo-600">
                    <Edit3 className="w-4 h-4 mr-2" /> Umbenennen
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleDelete} className="text-slate-400 hover:text-rose-500">
                    <Trash2 className="w-4 h-4 mr-2" /> Löschen
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <Button 
                variant="primary" 
                size="xl" 
                className="flex-1 lg:flex-none shadow-2xl shadow-indigo-500/20 py-6 px-10 rounded-[28px] hover:scale-105 active:scale-95 transition-all group"
                onClick={() => window.location.href = `/review/${folderId}`}
              >
                <Play className="w-6 h-6 fill-current group-hover:translate-x-0.5 transition-transform" /> 
                <span className="text-lg">Review starten</span>
              </Button>
              <div className="flex gap-4">
                <Button 
                  variant="outline" 
                  size="xl" 
                  className="flex-1 sm:flex-none py-6 px-10 rounded-[28px] border-2 border-slate-200 dark:border-white/10 hover:border-indigo-600 dark:hover:border-indigo-500/50 hover:bg-indigo-50/50 dark:hover:bg-indigo-500/5 hover:scale-105 active:scale-95 transition-all text-slate-900 dark:text-white"
                  onClick={() => window.location.href = `/words/new?folderId=${folderId}`}
                  title="Wort hinzufügen"
                >
                  <Plus className="w-6 h-6" /> 
                </Button>
                <Button 
                  variant="outline" 
                  size="xl" 
                  className="flex-1 sm:flex-none py-6 px-10 rounded-[28px] border-2 border-slate-200 dark:border-white/10 hover:border-indigo-600 hover:scale-105 active:scale-95 transition-all text-slate-900 dark:text-white"
                  onClick={() => setIsImportModalOpen(true)}
                  title="Wörter importieren"
                >
                  <Upload className="w-6 h-6" />
                </Button>
                <Button 
                  variant="outline" 
                  size="xl" 
                  className="flex-1 sm:flex-none py-6 px-10 rounded-[28px] border-2 border-slate-200 dark:border-white/10 hover:border-indigo-600 hover:scale-105 active:scale-95 transition-all text-slate-900 dark:text-white"
                  onClick={handleExport}
                  title="Ordner exportieren"
                >
                  <Download className="w-6 h-6" />
                </Button>
              </div>
            </div>
          </div>
        </header>

        <section className="space-y-16">
          <FolderStats 
            wordCount={folder.words.length} 
            learnedCount={folder.learned_count} 
            dueCount={folder.due_count} 
          />
          
          <div className="bg-white/30 dark:bg-slate-900/30 rounded-[48px] p-2 border border-slate-100 dark:border-white/5 shadow-inner">
            <WordTable words={folder.words} folderId={folderId} onSuccess={refetch} />
          </div>
        </section>
      </div>

      <ImportWordsModal 
        folderId={folderId}
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={refetch}
      />
    </div>
  );
}
