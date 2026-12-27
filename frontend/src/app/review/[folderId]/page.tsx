'use client';
import { use } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Check, RotateCw } from 'lucide-react';
import { useReview } from '@/hooks/useReview';
import { useFolders } from '@/hooks/useFolders';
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
    isRating,
    forceReview,
    setForceReview
  } = useReview(folderId);

  // Progress = cards done / (done + still due). The folder list is refetched after
  // every rating, so "still due" tracks reality (an "Again" card comes back).
  // In practice mode there is no due set, so measure against the folder size.
  const { folders } = useFolders();
  const folder = folders?.find((f: { id: number }) => String(f.id) === folderId);
  const total = forceReview ? folder?.word_count ?? 0 : sessionCount + (folder?.due_count ?? 0);
  const progress = total > 0 ? Math.min((sessionCount / total) * 100, 100) : 0;

  // Keyboard Shortcuts
  useKeyPress(' ', () => !isFlipped && setIsFlipped(true));
  useKeyPress('p', () => !word && !isLoading && setForceReview(true));
  useKeyPress('1', () => isFlipped && handleRate(1));

  useKeyPress('2', () => isFlipped && handleRate(2));
  useKeyPress('3', () => isFlipped && handleRate(3));
  useKeyPress('4', () => isFlipped && handleRate(4));
  useKeyPress('5', () => isFlipped && handleRate(5));

  if (isLoading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-slate-950 text-masculine">
      <RotateCw className="w-12 h-12 animate-spin" />
      <p className="font-black tracking-widest uppercase text-[10px] animate-pulse">Session vorbereiten...</p>
    </div>
  );

  if (!word) return (
    <div className="min-h-screen flex items-center justify-center p-4 text-center bg-slate-950">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-slate-900 border border-neuter/20 p-12 rounded-[64px] shadow-2xl max-w-md w-full">
        <div className="w-24 h-24 bg-neuter/10 border border-neuter/20 rounded-full flex items-center justify-center mx-auto mb-8 text-neuter">
           <Check className="w-12 h-12" />
        </div>
        <h2 className="text-3xl font-black mb-4 text-white">Gut gemacht!</h2>
        <p className="text-slate-400 mb-10 leading-relaxed font-medium">Dieser Ordner ist für heute leer. Komm morgen wieder!</p>

        <div className="flex flex-col gap-4">
          <Button
            variant="secondary"
            size="xl"
            className="w-full bg-white/10 border-white/20 hover:bg-white/20 text-white font-black"
            onClick={() => setForceReview(true)}
          >
            Trotzdem üben <span className="ml-2 text-[10px] text-white/40">(P)</span>
          </Button>


          <Link href="/dashboard" className="block">
            <Button variant="primary" size="xl" className="w-full bg-masculine">
              Dashboard
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );


  return (
    <div className="h-screen flex flex-col items-center p-4 sm:p-6 overflow-hidden bg-slate-950 text-white selection:bg-masculine selection:text-white">
      {/* Header - Compact */}
      <div className="w-full max-w-xl flex items-center justify-between mb-4 sm:mb-6">
        <Link href={`/folders/${folderId}`} className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl transition-all text-slate-400 hover:text-white border border-white/5 backdrop-blur-sm">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1 px-6">
          <ProgressBar
            value={progress}
            color="bg-masculine"
            showGlow
            className="bg-slate-900 h-1.5"
          />
        </div>
        <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest tabular-nums">
          {total > 0 ? `${Math.min(sessionCount, total)} / ${total}` : `#${sessionCount + 1}`}
        </div>
      </div>

      {/* Card Container - Flex grow to fill space, but capped */}
      <div className="flex-1 w-full flex items-center justify-center max-h-[460px] mb-4">
        <Flashcard
          word={word}
          isFlipped={isFlipped}
          onFlip={() => setIsFlipped(true)}
        />
      </div>

      {/* Rating Buttons / Bottom Section - Lower height */}
      <div className="w-full flex flex-col items-center justify-center h-[160px]">
        <RatingSystem
          onRate={handleRate}
          isVisible={isFlipped && !isRating}
        />

        {isRating && (
          <div className="flex items-center gap-3 text-masculine font-black uppercase tracking-widest text-[10px]">
            <RotateCw className="w-3.5 h-3.5 animate-spin" /> Speichern...
          </div>
        )}

        <AnimatePresence mode="wait">
          {!isRating && (
            <motion.p
              key={isFlipped ? 'rate' : 'flip'}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-2 text-slate-700 text-[9px] font-black uppercase tracking-[0.2em]"
            >
              {isFlipped ? '1-5 zum Bewerten' : 'Leertaste zum Umdrehen'}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
