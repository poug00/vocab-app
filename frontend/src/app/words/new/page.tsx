'use client';
import { useState, Suspense, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import Link from 'next/link';
import { ChevronLeft, Save, Plus, Info, BookOpen, Layers, Languages, Quote } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

function NewWordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const folderId = searchParams.get('folderId');

  const [partOfSpeech, setPartOfSpeech] = useState('noun');
  const [german, setGerman] = useState('');
  const [article, setArticle] = useState('der');
  const [plural, setPlural] = useState('');
  const [example, setExample] = useState('');
  const [note, setNote] = useState('');
  const [translations, setTranslations] = useState(['']);
  
  // Advanced features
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
    setLoading(true);
    setError('');

    try {
      const payload = {
        german,
        article: partOfSpeech === 'noun' ? article : '-', // Fix: only store article for nouns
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

      const url = folderId ? `/words?folder_id=${folderId}` : '/words';
      await api.post(url, payload);

      if (folderId) {
        router.push(`/folders/${folderId}`);
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Fehler beim Speichern');
      setLoading(false);
    }
  };

  const inputClasses = "w-full border-2 border-slate-100 bg-slate-50 p-5 rounded-[24px] text-slate-900 dark:text-white dark:bg-slate-800/50 dark:border-white/5 outline-none focus:border-indigo-600 focus:ring-8 focus:ring-indigo-100 dark:focus:ring-indigo-500/10 transition-all placeholder:text-slate-300 font-bold text-lg";
  const labelClasses = "block text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 px-2";

  const types = [
    { id: 'noun', label: 'Nomen', icon: BookOpen, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
    { id: 'verb', label: 'Verb', icon: Layers, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-500/10' },
    { id: 'adjective', label: 'Adjektiv', icon: Quote, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
    { id: 'adverb', label: 'Adverb', icon: Quote, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
    { id: 'phrase', label: 'Phrase', icon: Languages, color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-500/10' },
  ];

  return (
    <div className="min-h-screen p-4 sm:p-8 bg-[#020617]">
      <div className="max-w-4xl mx-auto">
        <Link href={folderId ? `/folders/${folderId}` : '/dashboard'} className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-400 transition-colors font-black text-xs uppercase tracking-widest mb-10 group">
          <div className="p-2 rounded-xl bg-white/5 group-hover:bg-white/10 transition-colors">
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          </div>
          Zurück
        </Link>
        
        <Card className="p-8 sm:p-16 border-none shadow-2xl bg-white dark:bg-slate-900 rounded-[48px]">
          <header className="flex items-center gap-6 mb-16">
             <div className="bg-indigo-600 p-5 rounded-[24px] text-white shadow-xl shadow-indigo-500/20">
                <Plus className="w-8 h-8" />
             </div>
             <div>
                <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Neues Wort</h1>
                <p className="text-slate-500 font-medium text-lg">Erweitere deinen Wortschatz</p>
             </div>
          </header>
          
          {error && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 p-6 rounded-[24px] mb-12 text-sm font-bold border border-rose-100 dark:border-rose-500/20 flex items-center gap-4">
              <div className="w-2 h-2 bg-rose-600 rounded-full animate-pulse shadow-[0_0_10px_rgba(225,29,72,0.5)]" />
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-16">
            {/* Step 1: Type Selection */}
            <div className="space-y-8">
              <label className={labelClasses}>1. Wortart wählen</label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                {types.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setPartOfSpeech(type.id)}
                    className={cn(
                      "flex flex-col items-center gap-4 p-6 rounded-[32px] transition-all border-2",
                      partOfSpeech === type.id 
                        ? "bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-500/20 scale-105" 
                        : "bg-slate-50 dark:bg-white/5 border-transparent text-slate-500 hover:bg-white dark:hover:bg-white/10 hover:border-slate-200 dark:hover:border-white/10"
                    )}
                  >
                    <type.icon className={cn("w-6 h-6", partOfSpeech === type.id ? "text-white" : type.color)} />
                    <span className="text-xs font-black uppercase tracking-widest">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Main Info */}
            <div className="space-y-12">
              <label className={labelClasses}>2. Wortdetails</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                <div className={partOfSpeech === 'noun' ? "sm:col-span-1" : "sm:col-span-2"}>
                  <label className={labelClasses}>Deutsch</label>
                  <input
                    type="text"
                    required
                    value={german}
                    onChange={(e) => setGerman(e.target.value)}
                    placeholder="z.B. Herausforderung"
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
                                : "bg-slate-50 dark:bg-white/5 border-transparent text-slate-400 hover:bg-white dark:hover:bg-white/10"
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

              {/* Verb Specifics */}
              <AnimatePresence>
                {partOfSpeech === 'verb' && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-10">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 bg-slate-50 dark:bg-white/5 p-8 rounded-[40px] border border-slate-100 dark:border-white/5">
                      <div>
                        <label className={labelClasses}>Präteritum</label>
                        <input
                          type="text"
                          value={praeteritum}
                          onChange={(e) => setPraeteritum(e.target.value)}
                          placeholder="z.B. ging"
                          className={inputClasses}
                        />
                      </div>
                      <div>
                        <label className={labelClasses}>Perfekt</label>
                        <input
                          type="text"
                          value={perfekt}
                          onChange={(e) => setPerfekt(e.target.value)}
                          placeholder="z.B. ist gegangen"
                          className={inputClasses}
                        />
                      </div>
                      <div className="sm:col-span-2 flex gap-10 px-2">
                        <label className="flex items-center gap-4 cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={isSeparable}
                            onChange={(e) => setIsSeparable(e.target.checked)}
                            className="w-7 h-7 rounded-xl border-2 border-slate-200 text-indigo-600 focus:ring-indigo-600 transition-all"
                          />
                          <span className="font-bold text-slate-500 group-hover:text-indigo-400">Trennbar</span>
                        </label>
                        <label className="flex items-center gap-4 cursor-pointer group">
                          <input
                            type="checkbox"
                            checked={isReflexive}
                            onChange={(e) => setIsReflexive(e.target.checked)}
                            className="w-7 h-7 rounded-xl border-2 border-slate-200 text-indigo-600 focus:ring-indigo-600 transition-all"
                          />
                          <span className="font-bold text-slate-500 group-hover:text-indigo-400">Reflexiv</span>
                        </label>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Step 3: Translations */}
            <div className="space-y-8">
              <label className={labelClasses}>3. Übersetzungen</label>
              <div className="space-y-4">
                {translations.map((t, i) => (
                  <div key={i} className="relative group">
                    <div className="absolute inset-y-0 left-5 flex items-center text-slate-300 group-focus-within:text-indigo-500 transition-colors">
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
                  className="w-full py-6 border-4 border-dashed border-slate-100 dark:border-white/5 rounded-[32px] text-slate-400 font-black uppercase text-xs tracking-widest hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/50 dark:hover:bg-indigo-500/5 transition-all"
                >
                  + Weitere hinzufügen
                </button>
              </div>
            </div>

            {/* Step 4: Examples & Notes */}
            <div className="space-y-10">
              <label className={labelClasses}>4. Kontext (Optional)</label>
              <div className="space-y-8">
                <div>
                  <label className={labelClasses}>Beispielsatz</label>
                  <textarea
                    value={example}
                    onChange={(e) => setExample(e.target.value)}
                    placeholder="z.B. Das ist eine große Herausforderung."
                    rows={3}
                    className={cn(inputClasses, "resize-none")}
                  />
                </div>
                <div>
                  <label className={labelClasses}>Notiz</label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Eigene Anmerkungen..."
                    className={inputClasses}
                  />
                </div>
              </div>
            </div>

            <div className="pt-10">
              <Button
                type="submit"
                isLoading={loading}
                size="xl"
                className="w-full shadow-2xl shadow-indigo-500/30 py-8 text-2xl rounded-[32px] bg-indigo-600 hover:bg-indigo-500"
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
