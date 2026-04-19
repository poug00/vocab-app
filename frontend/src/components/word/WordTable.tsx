import { motion } from 'framer-motion';
import { Settings, Plus, BookOpen } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface Word {
  id: string;
  german: string;
  article: string;
  translations: { translation: string }[];
}

interface WordTableProps {
  words: Word[];
  folderId?: string;
}

export const WordTable = ({ words, folderId }: WordTableProps) => {
  return (
    <Card className="p-0 overflow-hidden border-none shadow-indigo-100/10 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm rounded-[40px]">
      <div className="p-10 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
             <BookOpen className="w-6 h-6" />
          </div>
          <div>
             <h2 className="text-2xl font-black text-slate-900 dark:text-white leading-none">Vokabelliste</h2>
             <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Insgesamt {words.length} Einträge</p>
          </div>
        </div>
        {words.length > 0 && folderId && (
          <Button variant="ghost" size="sm" onClick={() => window.location.href = `/words/new?folderId=${folderId}`} className="text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 px-4">
            <Plus className="w-4 h-4 mr-2" /> Hinzufügen
          </Button>
        )}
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
            {words.map((word, i) => (
              <motion.tr 
                key={word.id} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="hover:bg-white dark:hover:bg-white/5 transition-all group"
              >
                <td className="px-10 py-8">
                  <div className="flex items-center gap-4">
                    <Badge 
                      variant={
                        word.article === 'der' ? 'blue' : 
                        word.article === 'die' ? 'rose' : 
                        word.article === 'das' ? 'emerald' : 'slate'
                      }
                      className="px-3 py-1 rounded-lg text-[10px] bg-opacity-10 dark:bg-opacity-20"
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
                  <button className="text-slate-300 hover:text-indigo-600 transition-all p-3 rounded-[20px] hover:bg-indigo-50 dark:hover:bg-indigo-500/10 hover:rotate-90">
                    <Settings className="w-5 h-5" />
                  </button>
                </td>
              </motion.tr>
            ))}
            
            {words.length === 0 && (
              <tr>
                <td colSpan={3} className="px-10 py-32 text-center">
                  <div className="max-w-md mx-auto">
                    <div className="w-20 h-20 bg-slate-50 dark:bg-white/5 rounded-[32px] flex items-center justify-center mx-auto mb-8 border-2 border-dashed border-slate-200 dark:border-white/10">
                      <Plus className="w-10 h-10 text-slate-300" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">Keine Wörter gefunden</h3>
                    <p className="text-slate-400 font-medium mb-10 leading-relaxed">
                      Dieser Ordner ist noch leer. Füge dein erstes Wort hinzu, um mit dem Lernen zu beginnen!
                    </p>
                    {folderId && (
                      <Button 
                        onClick={() => window.location.href = `/words/new?folderId=${folderId}`}
                        variant="primary"
                        size="lg"
                        className="rounded-2xl px-8 shadow-xl shadow-indigo-100 dark:shadow-none"
                      >
                        <Plus className="w-5 h-5 mr-2" /> Erstes Wort hinzufügen
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
