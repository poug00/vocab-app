'use client';
import { use } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronLeft, Check, RotateCw } from 'lucide-react';
import { useReview } from '@/hooks/useReview';
import { useKeyPress } from '@/hooks/useKeyPress';
import { Flashcard } from '@/components/review/Flashcard';
import { RatingSystem } from '@/components/review/RatingSystem';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Button } from '@/components/ui/Button';

export default function ReviewPage({ params }: { params: Promise<{ folderId: string }> }) {
  const { folderId } = use(params);
  const { 
    word, 
    isLoading, 
    isFlipped, 
    setIsFlipped, 
    sessionCount, 
    handleRate, 
    isRating 
  } = useReview(folderId);

  // Keyboard Shortcuts
  useKeyPress(' ', () => !isFlipped && setIsFlipped(true));
  useKeyPress('1', () => isFlipped && handleRate(1));
  useKeyPress('2', () => isFlipped && handleRate(2));
  useKeyPress('3', () => isFlipped && handleRate(3));
  useKeyPress('4', () => isFlipped && handleRate(4));
  useKeyPress('5', () => isFlipped && handleRate(5));

  if (isLoading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-slate-950">
      <RotateCw className="w-12 h-12 text-emerald-500 animate-spin" />
      <p className="text-emerald-500/50 font-black tracking-widest uppercase text-xs animate-pulse">Session vorbereiten...</p>
    </div>
  );

  if (!word) return (
    <div className="min-h-screen flex items-center justify-center p-4 text-center bg-slate-950">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-slate-900 border border-emerald-500/20 p-12 rounded-[64px] shadow-2xl max-w-md w-full">
        <div className="w-24 h-24 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-8 text-emerald-500">
           <Check className="w-12 h-12" />
        </div>
        <h2 className="text-3xl font-black mb-4 text-white">Gut gemacht!</h2>
        <p className="text-slate-400 mb-10 leading-relaxed font-medium">Dieser Ordner ist für heute leer. Komm morgen wieder für deine nächste Wiederholung!</p>
        <Link href="/dashboard" className="block">
          <Button variant="success" size="xl" className="w-full">
            Dashboard
          </Button>
        </Link>
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-8 overflow-hidden bg-slate-950 text-white selection:bg-emerald-500 selection:text-emerald-950">
      {/* Header */}
      <div className="w-full max-w-xl flex items-center justify-between mb-12">
        <Link href={`/folders/${folderId}`} className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all text-slate-400 hover:text-white border border-white/5 backdrop-blur-sm">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <div className="flex-1 px-8">
          <ProgressBar 
            value={Math.min(sessionCount * 10, 100)} 
            color="bg-emerald-500" 
            showGlow 
            className="bg-slate-900" 
          />
        </div>
        <div className="text-xs font-black text-slate-500 uppercase tracking-widest tabular-nums">
          Word #{sessionCount + 1}
        </div>
      </div>

      {/* Card Container */}
      <Flashcard 
        word={word} 
        isFlipped={isFlipped} 
        onFlip={() => setIsFlipped(true)} 
      />

      {/* Rating Buttons */}
      <RatingSystem 
        onRate={handleRate} 
        isVisible={isFlipped && !isRating} 
      />
      
      {isRating && (
        <div className="mt-16 flex items-center gap-3 text-emerald-500 font-black uppercase tracking-widest text-xs">
          <RotateCw className="w-4 h-4 animate-spin" /> Speichern...
        </div>
      )}

      {/* Shortcuts Hint */}
      {!isFlipped && (
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-12 text-slate-600 text-[10px] font-black uppercase tracking-[0.2em]"
        >
          Tipp: Leertaste zum Umdrehen
        </motion.p>
      )}
      {isFlipped && (
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-12 text-slate-600 text-[10px] font-black uppercase tracking-[0.2em]"
        >
          Tipp: Tasten 1-5 zur Bewertung
        </motion.p>
      )}
    </div>
  );
}
