import { motion } from 'framer-motion';
import { Sparkles, RotateCw, BookOpen, GraduationCap } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

interface FlashcardProps {
  word: any;
  isFlipped: boolean;
  onFlip: () => void;
}

export const Flashcard = ({ word, isFlipped, onFlip }: FlashcardProps) => {
  const getArticleStyles = (article: string) => {
    switch (article?.toLowerCase()) {
      case 'der': return 'bg-blue-600/90 border-blue-400/50 shadow-blue-500/20';
      case 'die': return 'bg-rose-600/90 border-rose-400/50 shadow-rose-500/20';
      case 'das': return 'bg-emerald-600/90 border-emerald-400/50 shadow-emerald-500/20';
      default: return 'bg-slate-800/90 border-slate-600/50 shadow-slate-950/20';
    }
  };

  const getArticleBadgeVariant = (article: string) => {
    switch (article?.toLowerCase()) {
      case 'der': return 'blue';
      case 'die': return 'rose';
      case 'das': return 'emerald';
      default: return 'slate';
    }
  };

  return (
    <div className="w-full max-w-xl relative perspective-1000 aspect-[4/5] sm:aspect-square max-h-[550px]">
      <motion.div 
        className={cn(
          "relative w-full h-full cursor-pointer preserve-3d transition-all duration-700 ease-in-out",
          isFlipped ? "rotate-y-180" : "hover:scale-105 hover:-rotate-1"
        )}
        onClick={() => !isFlipped && onFlip()}
      >
        {/* Front of Card - English */}
        <div className="absolute inset-0 backface-hidden bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-[64px] shadow-2xl flex flex-col items-center justify-center p-12 overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/5 rounded-full -ml-32 -mb-32 blur-3xl" />
          
          <div className="flex flex-col items-center gap-8 relative z-10 w-full">
            <p className="text-slate-500 font-black uppercase tracking-[0.4em] text-[10px] opacity-50">Englisch</p>
            <h1 className="text-5xl sm:text-6xl font-black text-white text-center leading-tight tracking-tighter drop-shadow-2xl">
              {word?.translations.map((t: any) => t.translation).join(', ')}
            </h1>
            <div className="mt-16 flex flex-col items-center gap-6">
               <div className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center bg-white/5 backdrop-blur-md shadow-xl animate-bounce">
                  <RotateCw className="w-6 h-6 text-slate-400" />
               </div>
               <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">Tap to reveal</p>
            </div>
          </div>
        </div>

        {/* Back of Card - German */}
        <div className={cn(
          "absolute inset-0 backface-hidden rotate-y-180 rounded-[64px] shadow-2xl flex flex-col p-10 sm:p-12 overflow-y-auto border-2 backdrop-blur-xl transition-all duration-500",
          word ? getArticleStyles(word.article) : "bg-slate-900 border-white/10"
        )}>
          {word && (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 relative z-10">
              {/* Soft Inner Glow */}
              <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none rounded-[60px]" />
              
              <div className="space-y-6 w-full relative z-10">
                <div className="flex justify-center gap-4">
                  <Badge variant={getArticleBadgeVariant(word.article)} className="px-5 py-1.5 rounded-full bg-black/20 border-white/10 text-white font-black text-[10px] backdrop-blur-md">
                    {word.article || 'Vokabel'}
                  </Badge>
                  <Badge variant="slate" className="px-5 py-1.5 rounded-full bg-black/40 border-transparent text-white/70 uppercase text-[9px] font-black tracking-widest backdrop-blur-md">
                    {word.part_of_speech}
                  </Badge>
                </div>
                <h2 className="text-5xl sm:text-7xl font-black text-white tracking-tighter leading-none drop-shadow-xl">
                  {word.german}
                </h2>
                {word.plural && (
                  <div className="inline-block px-6 py-2 rounded-2xl bg-black/20 text-white/90 font-bold text-lg border border-white/5 backdrop-blur-sm">
                    pl: {word.plural}
                  </div>
                )}
              </div>

              <div className="w-24 h-1 bg-white/20 rounded-full" />

              {/* Verb Info */}
              {(word.perfekt || word.praeteritum) && (
                <div className="grid grid-cols-2 gap-4 w-full relative z-10">
                  {word.praeteritum && (
                    <div className="p-5 bg-black/20 rounded-[32px] border border-white/10 backdrop-blur-md shadow-lg">
                      <p className="text-[9px] font-black text-white/40 uppercase mb-2 tracking-[0.2em]">Präteritum</p>
                      <p className="font-bold text-white text-lg tracking-tight">{word.praeteritum}</p>
                    </div>
                  )}
                  {word.perfekt && (
                    <div className="p-5 bg-black/20 rounded-[32px] border border-white/10 backdrop-blur-md shadow-lg">
                      <p className="text-[9px] font-black text-white/40 uppercase mb-2 tracking-[0.2em]">Perfekt</p>
                      <p className="font-bold text-white text-lg tracking-tight">{word.perfekt}</p>
                    </div>
                  )}
                </div>
              )}

              {word.example && (
                <div className="bg-black/20 p-8 rounded-[40px] w-full border border-white/10 relative overflow-hidden group backdrop-blur-md shadow-lg">
                  <div className="absolute -top-6 -right-6 opacity-10 group-hover:scale-125 transition-all duration-700">
                    <GraduationCap className="w-24 h-24 text-white" />
                  </div>
                  <p className="text-white/40 font-black uppercase tracking-[0.3em] text-[9px] mb-4 flex items-center gap-2 justify-center relative z-10">
                    <BookOpen className="w-4 h-4" /> Beispielsatz
                  </p>
                  <p className="text-white font-medium italic leading-relaxed text-xl relative z-10 tracking-tight">
                    "{word.example}"
                  </p>
                </div>
              )}
              
              {word.note && (
                <p className="text-white/60 text-sm font-medium italic bg-black/10 px-6 py-2 rounded-full border border-white/5">
                  Note: {word.note}
                </p>
              )}
            </div>
          )}
        </div>
      </motion.div>

      <style jsx global>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
};
