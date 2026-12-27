'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { X, Upload, FileJson, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { getApiErrorMessage } from '@/lib/utils';

interface ImportWordsModalProps {
  folderId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ImportWordsModal = ({ folderId, isOpen, onClose, onSuccess }: ImportWordsModalProps) => {
  const [importData, setImportData] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImport = async () => {
    setIsLoading(true);
    setError(null);
    let wordsToImport: unknown;
    try {
      const data = JSON.parse(importData);
      // Accept a plain array, or the folder export format ({ folder_name, words: [...] }).
      wordsToImport = Array.isArray(data) ? data : data?.words;
    } catch {
      setError('Ungültiges JSON-Format. Bitte überprüfe deine Daten.');
      setIsLoading(false);
      return;
    }

    if (!Array.isArray(wordsToImport)) {
      setError('Import-Daten müssen ein Array von Wörtern oder ein Ordner-Export sein.');
      setIsLoading(false);
      return;
    }

    try {
      await api.post(`/folders/${folderId}/import`, wordsToImport);
      onSuccess();
      onClose();
      setImportData('');
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Import fehlgeschlagen. Bitte überprüfe deine Daten.'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />
          <motion.div initial={{ opacity: 0, scale: 0.9, y: 40 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 40 }} className="relative bg-white dark:bg-slate-900 rounded-[48px] overflow-hidden w-full max-w-2xl shadow-2xl border border-slate-100 dark:border-white/5">
            <div className="p-8 sm:p-12">
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    <Upload className="w-6 h-6" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white">Vokabeln importieren</h3>
                </div>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-400"><X className="w-6 h-6" /></button>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-600 dark:text-rose-400 text-sm font-bold">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  {error}
                </div>
              )}

              <div className="space-y-6">
                <p className="text-slate-500 text-sm font-medium">Füge deine Vokabeln im JSON-Format ein. Du kannst den Export eines anderen Ordners verwenden.</p>

                <div className="relative group">
                   <div className="absolute top-4 left-4 text-slate-300 group-focus-within:text-indigo-500 transition-colors">
                      <FileJson className="w-5 h-5" />
                   </div>
                   <textarea
                    value={importData}
                    onChange={(e) => setImportData(e.target.value)}
                    placeholder='[{"german": "Haus", "translations": ["house"], "part_of_speech": "noun", "article": "das"}]'
                    className="w-full h-64 bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-100 dark:border-white/5 rounded-3xl p-6 pl-14 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-500/10 transition-all font-mono text-sm"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <Button variant="ghost" onClick={onClose} className="flex-1">Abbrechen</Button>
                  <Button
                    variant="primary"
                    onClick={handleImport}
                    isLoading={isLoading}
                    disabled={!importData.trim()}
                    className="flex-[2] py-4 rounded-2xl shadow-xl shadow-indigo-100 dark:shadow-none"
                  >
                    Vokabeln hinzufügen
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
