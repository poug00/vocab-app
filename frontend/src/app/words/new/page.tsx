'use client';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useFolders } from '@/hooks/useFolders';
import { getApiErrorMessage } from '@/lib/utils';
import Link from 'next/link';
import { ChevronDown, ChevronLeft, Save, Plus, BookOpen, Layers, Languages, Quote } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

function NewWordForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const folderParam = searchParams.get('folderId');

  // Every word must live in a folder. Opened from a folder, use it; opened from the
  // navbar, let the user pick one (defaulting to the first).
  const { folders, isLoading: foldersLoading } = useFolders();
  const [pickedFolderId, setPickedFolderId] = useState('');
  const folderId = folderParam ?? (pickedFolderId || (folders?.[0] ? String(folders[0].id) : null));

  const [partOfSpeech, setPartOfSpeech] = useState('noun');
  const [german, setGerman] = useState('');
  const [article, setArticle] = useState('der');
  const [plural, setPlural] = useState('');
  const [example, setExample] = useState('');
  const [note, setNote] = useState('');
  const [translations, setTranslations] = useState(['']);

  const [isSeparable, setIsSeparable] = useState(false);
  const [isReflexive, setIsReflexive] = useState(false);
  const [perfekt, setPerfekt] = useState('');
  const [praeteritum, setPraeteritum] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAddTranslation = () => setTranslations([...translations, '']);
  const handleTranslationChange = (index: number, value: string) => {
    const newTranslations = [...translations];
    newTranslations[index] = value;
    setTranslations(newTranslations);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderId) {
      setError('Bitte wähle zuerst einen Ordner.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const payload = {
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
      };

      await api.post(`/words?folder_id=${folderId}`, payload);
      // Invalidate cached views so the new word/counts show up immediately.
      queryClient.invalidateQueries({ queryKey: ['folder', folderId] });
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      router.push(`/folders/${folderId}`);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Fehler beim Speichern'));
      setLoading(false);
    }
  };

  const inputClasses = "w-full border-2 border-slate-100 bg-slate-50 p-5 rounded-[24px] text-slate-900 dark:text-white dark:bg-slate-800/50 dark:border-white/5 outline-none focus:border-masculine focus:ring-8 focus:ring-masculine/5 transition-all placeholder:text-slate-300 font-bold text-lg";
  const labelClasses = "block text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 px-2";

  const types = [
    { id: 'noun', label: 'Nomen', icon: BookOpen, color: 'text-masculine' },
    { id: 'verb', label: 'Verb', icon: Layers, color: 'text-feminine' },
    { id: 'adjective', label: 'Adjektiv', icon: Quote, color: 'text-neuter' },
    { id: 'adverb', label: 'Adverb', icon: Quote, color: 'text-accent' },
    { id: 'phrase', label: 'Phrase', icon: Languages, color: 'text-surface' },
  ];

  return (
    <div className="p-4 sm:p-8 pb-32">
      <div className="max-w-4xl mx-auto">
        <Link href={folderParam ? `/folders/${folderParam}` : '/dashboard'} className="inline-flex items-center gap-2 text-slate-500 hover:text-masculine transition-colors font-black text-[10px] uppercase tracking-widest mb-10 group">
          <div className="p-2 rounded-xl bg-white/5 group-hover:bg-masculine/10 transition-colors">
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          </div>
          Zurück zum Ordner
        </Link>

        <Card className="p-8 sm:p-16 border-none shadow-2xl bg-white dark:bg-slate-900 rounded-[48px]">
          <header className="flex items-center gap-6 mb-16">
             <div className="bg-masculine p-5 rounded-[24px] text-white shadow-xl shadow-masculine/20">
                <Plus className="w-8 h-8" />
             </div>
             <div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Neues Wort</h1>
                <p className="text-slate-500 font-black uppercase text-[10px] tracking-widest mt-1 opacity-60">Vokabular hinzufügen</p>
             </div>
          </header>

          <form onSubmit={handleSubmit} className="space-y-16">
            {!folderParam && (
              <div>
                <label htmlFor="folder" className={labelClasses}>Ordner</label>
                {folders?.length ? (
                  <div className="relative">
                  <select
                    id="folder"
                    value={folderId ?? ''}
                    onChange={(e) => setPickedFolderId(e.target.value)}
                    className={cn(inputClasses, "appearance-none cursor-pointer")}
                  >
                    {folders.map((f: { id: number; name: string }) => (
                      <option key={f.id} value={String(f.id)}>{f.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                  </div>
                ) : !foldersLoading ? (
                  <p className="text-slate-400 font-bold px-2">
                    Du hast noch keinen Ordner.{' '}
                    <Link href="/dashboard" className="text-masculine hover:underline">Lege zuerst einen an</Link>.
                  </p>
                ) : null}
              </div>
            )}

            <div className="space-y-8">
              <label className={labelClasses}>Wortart wählen</label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                {types.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setPartOfSpeech(type.id)}
                    className={cn(
                      "flex flex-col items-center gap-4 p-6 rounded-[32px] transition-all border-2",
                      partOfSpeech === type.id
                        ? "bg-masculine border-masculine text-white shadow-xl shadow-masculine/20 scale-105"
                        : "bg-slate-50 dark:bg-white/5 border-transparent text-slate-500 hover:bg-white dark:hover:bg-white/10"
                    )}
                  >
                    <type.icon className={cn("w-6 h-6", partOfSpeech === type.id ? "text-white" : type.color)} />
                    <span className="text-[10px] font-black uppercase tracking-widest">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-12">
              <label className={labelClasses}>Details</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                <div className={partOfSpeech === 'noun' ? "sm:col-span-1" : "sm:col-span-2"}>
                  <label className={labelClasses}>Deutsch</label>
                  <input
                    type="text"
                    required
                    value={german}
                    onChange={(e) => setGerman(e.target.value)}
                    placeholder="Wort eingeben..."
                    className={inputClasses}
                  />
                </div>

                <AnimatePresence mode="wait">
                  {partOfSpeech === 'noun' && (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                      <label className={labelClasses}>Artikel</label>
                      <div className="grid grid-cols-4 gap-3">
                        {['der', 'die', 'das', '-'].map((art) => (
                          <button
                            key={art}
                            type="button"
                            onClick={() => setArticle(art)}
                            className={cn(
                              "py-4 rounded-2xl font-black uppercase tracking-widest text-sm transition-all border-2",
                              article === art
                                ? "bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white shadow-lg"
                                : "bg-slate-50 dark:bg-white/5 border-transparent text-slate-400"
                            )}
                          >
                            {art}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {partOfSpeech === 'noun' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <label className={labelClasses}>Pluralform</label>
                  <input
                    type="text"
                    value={plural}
                    onChange={(e) => setPlural(e.target.value)}
                    placeholder="z.B. -en"
                    className={inputClasses}
                  />
                </motion.div>
              )}

              {partOfSpeech === 'verb' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-10">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 bg-slate-50 dark:bg-white/5 p-8 rounded-[40px] border border-slate-100 dark:border-white/5">
                    <div>
                      <label className={labelClasses}>Präteritum</label>
                      <input type="text" value={praeteritum} onChange={(e) => setPraeteritum(e.target.value)} placeholder="ging" className={inputClasses} />
                    </div>
                    <div>
                      <label className={labelClasses}>Perfekt</label>
                      <input type="text" value={perfekt} onChange={(e) => setPerfekt(e.target.value)} placeholder="ist gegangen" className={inputClasses} />
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            <div className="space-y-8">
              <label className={labelClasses}>Übersetzungen</label>
              <div className="space-y-4">
                {translations.map((t, i) => (
                  <div key={i} className="relative group">
                    <div className="absolute inset-y-0 left-5 flex items-center text-slate-300 group-focus-within:text-masculine transition-colors">
                       <Languages className="w-5 h-5" />
                    </div>
                    <input
                      type="text"
                      required={i === 0}
                      value={t}
                      onChange={(e) => handleTranslationChange(i, e.target.value)}
                      placeholder={`Übersetzung ${i + 1}`}
                      className={cn(inputClasses, "pl-14")}
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={handleAddTranslation}
                  className="w-full py-6 border-4 border-dashed border-slate-100 dark:border-white/5 rounded-[32px] text-slate-400 font-black uppercase text-xs tracking-widest hover:border-masculine hover:text-masculine hover:bg-masculine/5 transition-all"
                >
                  + Weitere hinzufügen
                </button>
              </div>
            </div>

            <div>
              <label className={labelClasses}>Beispielsatz</label>
              <textarea
                value={example}
                onChange={(e) => setExample(e.target.value)}
                placeholder="Kontextbeispiel..."
                rows={3}
                className={cn(inputClasses, "resize-none")}
              />
            </div>

            <div className="pt-10 space-y-6">
              {error && (
                <p role="alert" className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 font-bold text-sm">
                  {error}
                </p>
              )}
              <Button
                type="submit"
                disabled={!folderId}
                isLoading={loading}
                size="xl"
                className="w-full shadow-2xl shadow-masculine/20 bg-masculine py-8 text-2xl rounded-[32px]"
              >
                <Save className="w-7 h-7 mr-3" /> Wort speichern
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

export default function NewWordPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center font-bold text-slate-400">Laden...</div>}>
      <NewWordForm />
    </Suspense>
  );
}
