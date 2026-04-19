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

  const getFontSize = (text: string = '') => {
    if (text.length > 25) return 'text-2xl sm:text-3xl';
    if (text.length > 18) return 'text-3xl sm:text-4xl';
    if (text.length > 12) return 'text-4xl sm:text-5xl';
    return 'text-5xl sm:text-6xl';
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
    <div className="w-full max-w-xl relative perspective-1000 aspect-[4/4.5] sm:aspect-square max-h-[500px]">
      <motion.div 
        className={cn(
          "relative w-full h-full cursor-pointer preserve-3d transition-all duration-700 ease-in-out",
          isFlipped ? "rotate-y-180" : "hover:scale-105 hover:-rotate-1"
        )}
        onClick={() => !isFlipped && onFlip()}
      >
        {/* Front of Card - English */}
        <div className="absolute inset-0 backface-hidden bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-[64px] shadow-2xl flex flex-col items-center justify-center p-8 sm:p-12 overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -mr-32 -mt-32 blur-3xl" />
          
          <div className="flex flex-col items-center gap-6 relative z-10 w-full text-center">
            <p className="text-slate-500 font-black uppercase tracking-[0.4em] text-[10px] opacity-50">Englisch</p>
            <h1 className={cn(
              "font-black text-white leading-tight tracking-tighter drop-shadow-2xl px-4",
              getFontSize(word?.translations?.map((t: any) => t.translation).join(', '))
            )}>
              {word?.translations.map((t: any) => t.translation).join(', ')}
            </h1>
            <div className="mt-8 flex flex-col items-center gap-4">
               <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center bg-white/5 backdrop-blur-md shadow-xl animate-bounce">
                  <RotateCw className="w-5 h-5 text-slate-400" />
               </div>
               <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">Tap to reveal</p>
            </div>
          </div>
        </div>

        {/* Back of Card - German */}
        <div className={cn(
          "absolute inset-0 backface-hidden rotate-y-180 rounded-[64px] shadow-2xl flex flex-col p-8 sm:p-10 border-2 backdrop-blur-xl transition-all duration-500 overflow-hidden",
          word ? getArticleStyles(word.article) : "bg-slate-900 border-white/10"
        )}>
          {word && (
            <div className="flex-1 flex flex-col items-center justify-between text-center relative z-10 w-full py-2">
              {/* Soft Inner Glow */}
              <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none rounded-[60px]" />
              
              {/* Top Section */}
              <div className="space-y-3 w-full">
                <div className="flex justify-center gap-3">
                  <Badge variant={getArticleBadgeVariant(word.article)} className="px-4 py-1 rounded-full bg-black/20 border-white/10 text-white font-black text-[9px] backdrop-blur-md">
                    {word.article || 'Vokabel'}
                  </Badge>
                  <Badge variant="slate" className="px-4 py-1 rounded-full bg-black/40 border-transparent text-white/70 uppercase text-[8px] font-black tracking-widest backdrop-blur-md">
                    {word.part_of_speech}
                  </Badge>
                </div>
                <h2 className={cn(
                  "font-black text-white tracking-tighter leading-none drop-shadow-xl px-2",
                  getFontSize(word.german)
                )}>
                  {word.german}
                </h2>
                {word.plural && (
                  <div className="inline-block px-4 py-1 rounded-xl bg-black/20 text-white/90 font-bold text-sm border border-white/5 backdrop-blur-sm">
                    pl: {word.plural}
                  </div>
                )}
              </div>

              {/* Middle Section: Stats/Forms */}
              {(word.perfekt || word.praeteritum) && (
                <div className="grid grid-cols-2 gap-3 w-full px-2">
                  {word.praeteritum && (
                    <div className="p-3 bg-black/20 rounded-[20px] border border-white/10 backdrop-blur-md">
                      <p className="text-[8px] font-black text-white/40 uppercase mb-1 tracking-[0.2em]">Präteritum</p>
                      <p className="font-bold text-white text-xs sm:text-sm tracking-tight">{word.praeteritum}</p>
                    </div>
                  )}
                  {word.perfekt && (
                    <div className="p-3 bg-black/20 rounded-[20px] border border-white/10 backdrop-blur-md">
                      <p className="text-[8px] font-black text-white/40 uppercase mb-1 tracking-[0.2em]">Perfekt</p>
                      <p className="font-bold text-white text-xs sm:text-sm tracking-tight">{word.perfekt}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Bottom Section: Example */}
              {word.example && (
                <div className="bg-black/20 p-4 sm:p-5 rounded-[32px] w-full border border-white/10 relative overflow-hidden backdrop-blur-md">
                  <p className="text-white/40 font-black uppercase tracking-[0.3em] text-[8px] mb-2 flex items-center gap-2 justify-center">
                    <BookOpen className="w-3 h-3" /> Beispiel
                  </p>
                  <p className="text-white font-medium italic leading-snug text-sm sm:text-base tracking-tight line-clamp-2">
                    "{word.example}"
                  </p>
                </div>
              )}
              
              {word.note && (
                <p className="text-white/60 text-[10px] font-medium italic">
                  {word.note}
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
