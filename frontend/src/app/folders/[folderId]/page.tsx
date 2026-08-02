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
import { Dialog } from '@/components/ui/Dialog';

export default function FolderDetailsPage({ params }: { params: Promise<{ folderId: string }> }) {
  const { folderId } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [newName, setNewName] = useState('');

  const { data: folder, isLoading, error, refetch } = useQuery({
    queryKey: ['folder', folderId],
    queryFn: async () => {
      const res = await api.get(`/folders/${folderId}`);
      return res.data;
    }
  });

  const deleteFolderMutation = useMutation({
    mutationFn: async () => api.delete(`/folders/${folderId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      router.push('/dashboard');
    }
  });

  const renameFolderMutation = useMutation({
    mutationFn: async (updatedName: string) => api.put(`/folders/${folderId}`, { name: updatedName }),
    onSuccess: () => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      setShowRenameModal(false);
    }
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

  const handleConfirmRename = () => {
    if (newName.trim() && newName.trim() !== folder.name) {
      renameFolderMutation.mutate(newName.trim());
    } else {
      setShowRenameModal(false);
    }
  };

  if (isLoading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-masculine border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 font-bold animate-pulse uppercase text-[10px] tracking-widest">Wörter werden geladen...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center">
      <div className="bg-rose-50 text-rose-500 p-8 rounded-[40px] border border-rose-100 max-w-md">
        <p className="font-black text-2xl mb-4 uppercase tracking-tight text-feminine">Upps! Ordner nicht gefunden</p>
        <p className="text-slate-500 font-medium mb-8">Der Ordner existiert entweder nicht oder du hast keine Zugriffsberechtigung.</p>
        <Button variant="primary" onClick={() => router.push('/dashboard')} className="bg-masculine">
          Zurück zum Dashboard
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen p-4 sm:p-8 selection:bg-masculine selection:text-white pb-32">
      <div className="max-w-6xl mx-auto">
        <Breadcrumbs items={[{ label: folder.name }]} />

        <header className="flex flex-col gap-10 mb-16">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-10 bg-white/5 dark:bg-slate-900/50 backdrop-blur-xl p-8 sm:p-12 rounded-[48px] border border-white/5 shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="bg-masculine p-4 rounded-[24px] text-white shadow-xl shadow-masculine/20">
                  <BookOpen className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <span className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px]">Vokabel-Ordner</span>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-neuter animate-pulse" />
                    <span className="text-neuter font-bold text-xs uppercase tracking-widest">Aktiv</span>
                  </div>
                </div>
              </div>
              <div>
                <h1 className="text-4xl sm:text-6xl font-black text-slate-900 dark:text-white leading-none tracking-tighter mb-4">{folder.name}</h1>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => { setNewName(folder.name); setShowRenameModal(true); }} className="text-slate-400 hover:text-masculine px-4">
                    <Edit3 className="w-4 h-4 mr-2" /> Umbenennen
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setShowDeleteConfirm(true)} className="text-slate-400 hover:text-feminine px-4">
                    <Trash2 className="w-4 h-4 mr-2" /> Löschen
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <Button
                variant="primary"
                size="xl"
                className="flex-1 lg:flex-none shadow-2xl shadow-masculine/20 bg-masculine py-6 px-10 rounded-[28px]"
                onClick={() => router.push(`/review/${folderId}`)}
              >
                <Play className="w-6 h-6 fill-current" />
                <span className="text-lg">Review starten</span>
              </Button>
              <div className="flex gap-4">
                <Button
                  variant="outline"
                  size="xl"
                  className="flex-1 sm:flex-none py-6 px-10 rounded-[28px] hover:border-masculine hover:bg-masculine/5"
                  onClick={() => router.push(`/words/new?folderId=${folderId}`)}
                  title="Wort hinzufügen"
                >
                  <Plus className="w-6 h-6" />
                </Button>
                <Button
                  variant="outline"
                  size="xl"
                  className="flex-1 sm:flex-none py-6 px-10 rounded-[28px] hover:border-masculine hover:bg-masculine/5"
                  onClick={() => setIsImportModalOpen(true)}
                  title="Wörter importieren"
                >
                  <Upload className="w-6 h-6" />
                </Button>
                <Button
                  variant="outline"
                  size="xl"
                  className="flex-1 sm:flex-none py-6 px-10 rounded-[28px] hover:border-masculine hover:bg-masculine/5"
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

          <div className="bg-white/5 dark:bg-slate-900/30 rounded-[48px] p-2 border border-white/5 shadow-inner">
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

      <Dialog
        isOpen={showRenameModal}
        onClose={() => setShowRenameModal(false)}
        title="Sammlung umbenennen"
        confirmLabel="Änderungen speichern"
        variant="info"
        onConfirm={handleConfirmRename}
        isLoading={renameFolderMutation.isPending}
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
        title="Sammlung löschen?"
        description={`Möchtest du "${folder.name}" wirklich löschen? Alle enthaltenen Vokabeln werden dauerhaft entfernt.`}
        variant="danger"
        confirmLabel="Dauerhaft löschen"
        onConfirm={() => deleteFolderMutation.mutate()}
        isLoading={deleteFolderMutation.isPending}
      />
    </div>
  );
}
