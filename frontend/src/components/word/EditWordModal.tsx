'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { X, Save, Trash2, Info, BookOpen, Layers, Languages, Quote, Edit3 } from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Dialog } from '@/components/ui/Dialog';

interface EditWordModalProps {
  word: any;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const EditWordModal = ({ word, isOpen, onClose, onSuccess }: EditWordModalProps) => {
  const [partOfSpeech, setPartOfSpeech] = useState(word?.part_of_speech || 'noun');
  const [german, setGerman] = useState(word?.german || '');
  const [article, setArticle] = useState(word?.article || 'der');
  const [plural, setPlural] = useState(word?.plural || '');
  const [example, setExample] = useState(word?.example || '');
  const [note, setNote] = useState(word?.note || '');
  const [translations, setTranslations] = useState<string[]>(word?.translations?.map((t: any) => t.translation) || ['']);
  
  const [isSeparable, setIsSeparable] = useState(word?.is_separable || false);
  const [isReflexive, setIsReflexive] = useState(word?.is_reflexive || false);
  const [perfekt, setPerfekt] = useState(word?.perfekt || '');
  const [praeteritum, setPraeteritum] = useState(word?.praeteritum || '');

  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteDeleteConfirm] = useState(false);

  useEffect(() => {
    if (word) {
      setPartOfSpeech(word.part_of_speech || 'noun');
      setGerman(word.german);
      setArticle(word.article || 'der');
      setPlural(word.plural || '');
      setExample(word.example || '');
      setNote(word.note || '');
      setTranslations(word.translations?.map((t: any) => t.translation) || ['']);
      setIsSeparable(word.is_separable || false);
      setIsReflexive(word.is_reflexive || false);
      setPerfekt(word.perfekt || '');
      setPraeteritum(word.praeteritum || '');
    }
  }, [word]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put(`/words/${word.id}`, {
        german,
        article: partOfSpeech === 'noun' ? article : '-',
        plural: partOfSpeech === 'noun' ? plural : '',
        part_of_speech: partOfSpeech,
        example,
        note,
        translations: translations.filter(t => t.trim() !== ''),
        is_separable: partOfSpeech === 'verb' ? isSeparable : false,
        is_reflexive: partOfSpeech === 'verb' ? isReflexive : false,
        perfekt: partOfSpeech === 'verb' ? perfekt : '',
        praeteritum: partOfSpeech === 'verb' ? praeteritum : ''
      });
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/words/${word.id}`);
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
      setShowDeleteDeleteConfirm(false);
    }
  };

  const inputClasses = "w-full border-2 border-slate-100 bg-slate-50 p-4 rounded-2xl text-slate-900 dark:text-white dark:bg-slate-800 dark:border-white/5 outline-none focus:border-masculine focus:ring-4 focus:ring-masculine/10 transition-all placeholder:text-slate-300 font-bold";
  const labelClasses = "block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1";

  const types = [
    { id: 'noun', label: 'Nomen', icon: BookOpen, color: 'text-masculine' },
    { id: 'verb', label: 'Verb', icon: Layers, color: 'text-feminine' },
    { id: 'adjective', label: 'Adjektiv', icon: Quote, color: 'text-neuter' },
    { id: 'adverb', label: 'Adverb', icon: Quote, color: 'text-accent' },
    { id: 'phrase', label: 'Phrase', icon: Languages, color: 'text-surface' },
  ];

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.9, y: 40 }} 
              className="relative bg-white dark:bg-slate-900 rounded-[48px] w-full max-w-2xl shadow-2xl border border-white/5 max-h-[90vh] flex flex-col"
            >
              <div className="p-8 sm:p-12 overflow-y-auto">
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 rounded-2xl bg-masculine text-white shadow-xl shadow-masculine/20">
                    <Edit3 className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Bearbeiten</h3>
                    <p className="text-slate-500 font-black uppercase text-[9px] tracking-widest mt-0.5 opacity-60">Vokabel anpassen</p>
                  </div>
                  <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-400"><X className="w-6 h-6" /></button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-10">
                  <div className="space-y-4">
                    <label className={labelClasses}>Wortart</label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {types.map((type) => (
                        <button
                          key={type.id}
                          type="button"
                          onClick={() => setPartOfSpeech(type.id)}
                          className={cn(
                            "flex flex-col items-center gap-2 p-4 rounded-2xl transition-all border-2",
                            partOfSpeech === type.id 
                              ? "bg-masculine border-masculine text-white shadow-lg scale-105" 
                              : "bg-slate-50 dark:bg-white/5 border-transparent text-slate-500 hover:bg-white dark:hover:bg-white/10"
                          )}
                        >
                          <type.icon className={cn("w-5 h-5", partOfSpeech === type.id ? "text-white" : type.color)} />
                          <span className="text-[10px] font-black uppercase tracking-widest">{type.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className={partOfSpeech === 'noun' ? "sm:col-span-1" : "sm:col-span-2"}>
                      <label className={labelClasses}>Deutsch</label>
                      <input type="text" required value={german} onChange={(e) => setGerman(e.target.value)} className={inputClasses} />
                    </div>
                    
                    {partOfSpeech === 'noun' && (
                      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                        <label className={labelClasses}>Artikel</label>
                        <div className="grid grid-cols-4 gap-2">
                          {['der', 'die', 'das', '-'].map((art) => (
                            <button
                              key={art}
                              type="button"
                              onClick={() => setArticle(art)}
                              className={cn(
                                "py-3 rounded-xl font-black uppercase text-xs transition-all border-2",
                                article === art 
                                  ? "bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white" 
                                  : "bg-slate-50 dark:bg-white/5 border-transparent text-slate-400"
                              )}
                            >
                              {art}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {partOfSpeech === 'noun' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                      <label className={labelClasses}>Plural</label>
                      <input type="text" value={plural} onChange={(e) => setPlural(e.target.value)} className={inputClasses} />
                    </motion.div>
                  )}

                  {partOfSpeech === 'verb' && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 dark:bg-white/5 p-6 rounded-3xl border border-slate-100 dark:border-white/5">
                        <div><label className={labelClasses}>Präteritum</label><input type="text" value={praeteritum} onChange={(e) => setPraeteritum(e.target.value)} className={inputClasses} /></div>
                        <div><label className={labelClasses}>Perfekt</label><input type="text" value={perfekt} onChange={(e) => setPerfekt(e.target.value)} className={inputClasses} /></div>
                      </div>
                    </motion.div>
                  )}

                  <div className="space-y-6">
                    <div>
                      <label className={labelClasses}>Übersetzungen (Kommata-getrennt)</label>
                      <div className="relative group">
                        <div className="absolute inset-y-0 left-4 flex items-center text-slate-300 group-focus-within:text-masculine transition-colors">
                          <Languages className="w-4 h-4" />
                        </div>
                        <input type="text" value={translations.join(', ')} onChange={(e) => setTranslations(e.target.value.split(',').map(s => s.trim()))} className={cn(inputClasses, "pl-12")} />
                      </div>
                    </div>

                    <div>
                      <label className={labelClasses}>Beispielsatz</label>
                      <textarea 
                        value={example} 
                        onChange={(e) => setExample(e.target.value)} 
                        className={cn(inputClasses, "resize-none h-24")} 
                        placeholder="Wie wird das Wort im Satz verwendet?"
                      />
                    </div>

                    <div>
                      <label className={labelClasses}>Notiz</label>
                      <input 
                        type="text" 
                        value={note} 
                        onChange={(e) => setNote(e.target.value)} 
                        className={inputClasses} 
                        placeholder="Zusätzliche Infos..."
                      />
                    </div>
                  </div>

                  <div className="flex gap-4 pt-6">
                    <Button type="button" variant="ghost" onClick={() => setShowDeleteDeleteConfirm(true)} className="flex-1 py-4 text-feminine hover:bg-feminine/5 rounded-2xl font-black uppercase text-xs tracking-widest transition-all"><Trash2 className="w-5 h-5 mr-2" /> Löschen</Button>
                    <Button type="submit" variant="primary" isLoading={loading} className="flex-[2] py-4 rounded-2xl shadow-xl shadow-masculine/20 bg-masculine"><Save className="w-5 h-5 mr-2" /> Änderungen speichern</Button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Dialog 
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteDeleteConfirm(false)}
        title="Wort löschen?"
        description={`Möchtest du "${german}" wirklich aus deinem Wortschatz entfernen? Dies kann nicht rückgängig gemacht werden.`}
        variant="danger"
        confirmLabel="Endgültig löschen"
        cancelLabel="Abbrechen"
        onConfirm={handleConfirmDelete}
        isLoading={deleting}
      />
    </>
  );
};
