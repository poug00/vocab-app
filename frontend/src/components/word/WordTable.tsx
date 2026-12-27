import { useState, useMemo, useDeferredValue } from 'react';
import Link from 'next/link';
import { Settings, Plus, BookOpen, Search, X, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EditWordModal } from './EditWordModal';
import { ViewWordModal } from './ViewWordModal';

interface Word {
  id: string;
  german: string;
  article: string;
  translations: { translation: string }[];
  part_of_speech: string;
  plural?: string;
  example?: string;
  note?: string;
  is_separable?: boolean;
  is_reflexive?: boolean;
  perfekt?: string;
  praeteritum?: string;
}

// Rows rendered up front; more are revealed on demand. Keeps the DOM (and every
// style/layout pass) bounded for large folders.
const PAGE_SIZE = 100;

interface WordTableProps {
  words: Word[];
  folderId?: string;
  onSuccess?: () => void;
}

export const WordTable = ({ words, folderId, onSuccess }: WordTableProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // Filtering runs against a deferred copy of the term so typing stays responsive
  // even when the list is long.
  const deferredSearch = useDeferredValue(searchTerm);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [lastSearch, setLastSearch] = useState(deferredSearch);
  if (lastSearch !== deferredSearch) {
    // A new search starts again from the first page.
    setLastSearch(deferredSearch);
    setVisibleCount(PAGE_SIZE);
  }

  const filteredWords = useMemo(() => {
    const term = deferredSearch.trim().toLowerCase();
    if (!term) return words;
    return words.filter(word =>
      word.german.toLowerCase().includes(term) ||
      word.translations.some(t => t.translation.toLowerCase().includes(term))
    );
  }, [words, deferredSearch]);

  const visibleWords = filteredWords.slice(0, visibleCount);

  const handleEditClick = (word: Word) => {
    setSelectedWord(word);
    setIsEditModalOpen(true);
  };

  const handleViewClick = (word: Word) => {
    setSelectedWord(word);
    setIsViewModalOpen(true);
  };

  return (
    <Card className="p-0 border-none shadow-indigo-100/10 bg-white/50 dark:bg-slate-900/50 rounded-[40px] relative">
      <div className="p-8 sm:p-10 border-b border-slate-100 dark:border-white/5 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-masculine/10 text-masculine">
               <BookOpen className="w-6 h-6" />
            </div>
            <div>
               <h2 className="text-2xl font-black text-slate-900 dark:text-white leading-none">Vokabelliste</h2>
               <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Insgesamt {words.length} Einträge</p>
            </div>
          </div>
          {folderId && (
            <Link href={`/words/new?folderId=${folderId}`}>
              <Button
                variant="primary"
                size="md"
                className="rounded-xl px-6 bg-masculine"
              >
                <Plus className="w-4 h-4 mr-2" /> Wort hinzufügen
              </Button>
            </Link>
          )}
        </div>

        <div className="relative group max-w-xl">
          <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
            <Search className="w-5 h-5 text-slate-400 group-focus-within:text-masculine transition-colors" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Nach Deutsch oder Übersetzung suchen..."
            className="w-full bg-slate-50 dark:bg-white/5 border-2 border-slate-100 dark:border-white/5 py-4 pl-14 pr-12 rounded-2xl outline-none focus:border-masculine/50 focus:ring-4 focus:ring-masculine/5 transition-all font-bold text-slate-900 dark:text-white placeholder:text-slate-400"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute inset-y-0 right-4 flex items-center p-2 text-slate-400 hover:text-feminine transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-white/5">
              <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Deutsch</th>
              <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Übersetzung</th>
              <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Aktion</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {visibleWords.map((word) => (
                <tr
                  key={word.id}
                  className="hover:bg-white dark:hover:bg-white/5 transition-colors group"
                >
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-4">
                      <Badge
                        variant={
                          word.article === 'der' ? 'blue' :
                          word.article === 'die' ? 'rose' :
                          word.article === 'das' ? 'emerald' : 'slate'
                        }
                        className="px-3 py-1 rounded-lg text-[10px]"
                      >
                        {word.article || 'Wort'}
                      </Badge>
                      <span className="font-black text-slate-900 dark:text-slate-100 text-xl tracking-tight group-hover:translate-x-1 transition-transform inline-block">
                        {word.german}
                      </span>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex flex-wrap gap-2">
                      {word.translations.map((t, idx) => (
                        <span key={idx} className="bg-slate-100 dark:bg-white/5 px-4 py-1.5 rounded-full text-slate-600 dark:text-slate-400 font-bold text-sm border border-slate-200/50 dark:border-white/5">
                          {t.translation}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-10 py-8 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleViewClick(word)}
                        className="text-slate-300 hover:text-masculine transition-all p-3 rounded-[20px] hover:bg-masculine/10"
                        title="Details ansehen"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleEditClick(word)}
                        className="text-slate-300 hover:text-masculine transition-all p-3 rounded-[20px] hover:bg-masculine/10 hover:rotate-90"
                        title="Bearbeiten"
                      >
                        <Settings className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

            {filteredWords.length === 0 && (
              <tr>
                <td colSpan={3} className="px-10 py-32 text-center">
                  <div className="max-w-md mx-auto">
                    <div className="w-20 h-20 bg-slate-50 dark:bg-white/5 rounded-[32px] flex items-center justify-center mx-auto mb-8 border-2 border-dashed border-slate-200 dark:border-white/10">
                      <Plus className="w-10 h-10 text-slate-300" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">Keine Wörter gefunden</h3>
                    <p className="text-slate-400 font-medium mb-10 leading-relaxed">
                      {words.length > 0
                        ? 'Keine Treffer für deine Suche.'
                        : 'Dieser Ordner ist noch leer. Füge dein erstes Wort hinzu, um mit dem Lernen zu beginnen!'}
                    </p>
                    {folderId && words.length === 0 && (
                      <Link href={`/words/new?folderId=${folderId}`}>
                        <Button
                          variant="primary"
                          size="lg"
                          className="rounded-2xl px-8 shadow-xl bg-masculine"
                        >
                          <Plus className="w-5 h-5 mr-2" /> Erstes Wort hinzufügen
                        </Button>
                      </Link>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {filteredWords.length > visibleCount && (
        <div className="p-8 flex justify-center border-t border-slate-100 dark:border-white/5">
          <Button
            variant="outline"
            size="md"
            className="rounded-xl px-6"
            onClick={() => setVisibleCount(count => count + PAGE_SIZE)}
          >
            Weitere {Math.min(PAGE_SIZE, filteredWords.length - visibleCount)} von {filteredWords.length - visibleCount} anzeigen
          </Button>
        </div>
      )}

      <EditWordModal
        word={selectedWord}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={() => onSuccess?.()}
      />

      <ViewWordModal
        word={selectedWord}
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
      />
    </Card>
  );
};
