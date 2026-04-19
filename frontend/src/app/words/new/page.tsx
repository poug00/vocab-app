'use client';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import Link from 'next/link';
import { ChevronLeft, Save, Plus, Info } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

function NewWordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const folderId = searchParams.get('folderId');

  const [german, setGerman] = useState('');
  const [article, setArticle] = useState('der');
  const [plural, setPlural] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('noun');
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
        article,
        plural,
        part_of_speech: partOfSpeech,
        example,
        note,
        translations: translations.filter(t => t.trim() !== ''),
        is_separable: isSeparable,
        is_reflexive: isReflexive,
        perfekt,
        praeteritum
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

  const inputClasses = "w-full border-2 border-slate-200 bg-white p-4 rounded-2xl text-slate-900 dark:text-white dark:bg-slate-800 dark:border-white/5 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-500/10 transition-all placeholder:text-slate-300 font-bold";
  const labelClasses = "block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1";

  return (
    <div className="min-h-screen p-4 sm:p-8">
      <div className="max-w-3xl mx-auto">
        <Link href={folderId ? `/folders/${folderId}` : '/dashboard'} className="inline-flex items-center gap-2 text-slate-400 hover:text-indigo-600 transition-colors font-bold text-sm mb-8 group">
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Zurück zum Ordner
        </Link>
        
        <Card className="p-8 sm:p-12 border-none shadow-indigo-100/20">
          <header className="flex items-center gap-4 mb-12">
             <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-lg shadow-indigo-100">
                <Plus className="w-6 h-6" />
             </div>
             <div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white">Neues Wort</h1>
                <p className="text-slate-400 font-bold text-sm uppercase tracking-tighter">Füge dein Vokabular hinzu</p>
             </div>
          </header>
          
          {error && (
            <div className="bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 p-5 rounded-2xl mb-10 text-sm font-bold border border-rose-100 dark:border-rose-500/20 flex items-center gap-4">
              <div className="w-2.5 h-2.5 bg-rose-600 rounded-full animate-pulse shadow-[0_0_10px_rgba(225,29,72,0.5)]" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-12">
            {/* Primary Info */}
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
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
                
                {partOfSpeech === 'noun' && (
                  <div>
                    <label className={labelClasses}>Artikel</label>
                    <select
                      value={article}
                      onChange={(e) => setArticle(e.target.value)}
                      className={inputClasses}
                    >
                      <option value="der">der</option>
                      <option value="die">die</option>
                      <option value="das">das</option>
                      <option value="-">-</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <label className={labelClasses}>Wortart</label>
                  <select
                    value={partOfSpeech}
                    onChange={(e) => setPartOfSpeech(e.target.value)}
                    className={inputClasses}
                  >
                    <option value="noun">Nomen</option>
                    <option value="verb">Verb</option>
                    <option value="adjective">Adjektiv</option>
                    <option value="adverb">Adverb</option>
                    <option value="phrase">Phrase</option>
                  </select>
                </div>
                
                {partOfSpeech === 'noun' && (
                  <div>
                    <label className={labelClasses}>Plural</label>
                    <input
                      type="text"
                      value={plural}
                      onChange={(e) => setPlural(e.target.value)}
                      placeholder="z.B. -en"
                      className={inputClasses}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Verb Features (Dynamic) */}
            {partOfSpeech === 'verb' && (
              <div className="bg-slate-50 dark:bg-slate-900/50 p-8 rounded-[40px] space-y-8 border border-slate-100 dark:border-white/5 shadow-inner">
                <div className="flex items-center gap-2 mb-2">
                  <Info className="w-4 h-4 text-indigo-600" />
                  <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Verb-Konjugation</p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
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
                </div>

                <div className="flex gap-10 px-1">
                  <label className="flex items-center gap-4 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={isSeparable}
                      onChange={(e) => setIsSeparable(e.target.checked)}
                      className="w-6 h-6 rounded-lg border-2 border-slate-300 text-indigo-600 focus:ring-indigo-600 cursor-pointer dark:bg-slate-800 dark:border-white/10 transition-all"
                    />
                    <span className="text-sm font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">Trennbar</span>
                  </label>
                  <label className="flex items-center gap-4 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={isReflexive}
                      onChange={(e) => setIsReflexive(e.target.checked)}
                      className="w-6 h-6 rounded-lg border-2 border-slate-300 text-indigo-600 focus:ring-indigo-600 cursor-pointer dark:bg-slate-800 dark:border-white/10 transition-all"
                    />
                    <span className="text-sm font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">Reflexiv</span>
                  </label>
                </div>
              </div>
            )}

            {/* Translations */}
            <div className="space-y-6">
              <label className={labelClasses}>Übersetzungen</label>
              <div className="space-y-4">
                {translations.map((t, i) => (
                  <input
                    key={i}
                    type="text"
                    required={i === 0}
                    value={t}
                    onChange={(e) => handleTranslationChange(i, e.target.value)}
                    placeholder={`Übersetzung ${i + 1}`}
                    className={inputClasses}
                  />
                ))}
                <button
                  type="button"
                  onClick={handleAddTranslation}
                  className="w-full py-5 border-2 border-dashed border-slate-200 dark:border-white/10 rounded-2xl text-slate-400 font-bold hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/50 dark:hover:bg-indigo-500/5 transition-all text-sm group"
                >
                  <span className="group-hover:scale-110 inline-block transition-transform">+ Weitere Übersetzung hinzufügen</span>
                </button>
              </div>
            </div>

            {/* Example */}
            <div>
              <label className={labelClasses}>Beispielsatz</label>
              <textarea
                value={example}
                onChange={(e) => setExample(e.target.value)}
                placeholder="z.B. Das ist eine große Herausforderung."
                rows={3}
                className={inputClasses}
              />
            </div>

            <div className="pt-8">
              <Button
                type="submit"
                isLoading={loading}
                size="xl"
                className="w-full shadow-2xl shadow-indigo-500/20 py-6 text-xl rounded-[32px] hover:scale-[1.02] active:scale-95 transition-all"
              >
                <Save className="w-6 h-6" /> Wort speichern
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
