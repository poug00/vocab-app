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
      case 'der': return 'bg-masculine border-white/30 shadow-2xl';
      case 'die': return 'bg-feminine border-white/30 shadow-2xl';
      case 'das': return 'bg-neuter border-white/30 shadow-2xl';
      default: return 'bg-surface border-white/30 shadow-2xl';
    }
  };

  const getFontSize = (text: string = '') => {
    if (text.length > 25) return 'text-xl sm:text-2xl';
    if (text.length > 18) return 'text-2xl sm:text-3xl';
    if (text.length > 12) return 'text-3xl sm:text-4xl';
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
    <div className="w-full max-w-xl relative perspective-1000 aspect-square max-h-[450px]">
      <motion.div 
        className={cn(
          "relative w-full h-full cursor-pointer preserve-3d transition-all duration-700 ease-in-out",
          isFlipped ? "rotate-y-180" : "hover:scale-[1.01]"
        )}
        onClick={() => !isFlipped && onFlip()}
      >
        {/* Front of Card - English */}
        <div className="absolute inset-0 backface-hidden bg-slate-900 border border-white/10 rounded-[48px] flex flex-col items-center justify-center p-8 overflow-hidden shadow-2xl">
          <div className="flex flex-col items-center gap-6 relative z-10 w-full text-center">
            <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px] opacity-50">Translation</p>
            <h1 className={cn(
              "font-black text-white leading-tight px-4",
              getFontSize(word?.translations?.map((t: any) => t.translation).join(', '))
            )}>
              {word?.translations.map((t: any) => t.translation).join(', ')}
            </h1>
            <div className="mt-8 flex flex-col items-center gap-4">
               <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center bg-white/5 backdrop-blur-md">
                  <RotateCw className="w-5 h-5 text-slate-400" />
               </div>
               <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Reveal German</p>
            </div>
          </div>
        </div>

        {/* Back of Card - German */}
        <div className={cn(
          "absolute inset-0 backface-hidden rotate-y-180 rounded-[48px] flex flex-col p-6 sm:p-8 border-2 transition-all duration-500 overflow-hidden",
          word ? getArticleStyles(word.article) : "bg-slate-900 border-white/10"
        )}>
          {word && (
            <div className="flex-1 flex flex-col items-center justify-between text-center relative z-10 w-full py-2">
              <div className="space-y-4 w-full pt-2">
                <div className="flex justify-center gap-3">
                  <Badge variant={getArticleBadgeVariant(word.article)} className="px-4 py-1 rounded-full bg-black/20 border-white/20 text-white font-black text-[10px]">
                    {word.article || 'Wort'}
                  </Badge>
                  <Badge variant="slate" className="px-4 py-1 rounded-full bg-black/20 border-transparent text-white font-black uppercase text-[9px] tracking-widest">
                    {word.part_of_speech}
                  </Badge>
                </div>
                <h2 className={cn(
                  "font-black text-slate-950 leading-tight px-2 drop-shadow-sm",
                  getFontSize(word.german)
                )}>
                  {word.german}
                </h2>
                {word.plural && (
                  <div className="inline-block px-4 py-1 rounded-xl bg-accent/20 text-accent font-black text-lg border-2 border-accent/40 shadow-xl shadow-accent/5 backdrop-blur-md">
                    pl: {word.plural}
                  </div>
                )}
              </div>

              {(word.perfekt || word.praeteritum) && (
                <div className="grid grid-cols-2 gap-3 w-full px-2">
                  {word.praeteritum && (
                    <div className="p-4 bg-white/20 rounded-[24px] border border-white/30 backdrop-blur-sm">
                      <p className="text-[9px] font-black text-slate-900/50 uppercase mb-1 tracking-widest">Präteritum</p>
                      <p className="font-black text-slate-950 text-sm tracking-tight">{word.praeteritum}</p>
                    </div>
                  )}
                  {word.perfekt && (
                    <div className="p-4 bg-white/20 rounded-[24px] border border-white/30 backdrop-blur-sm">
                      <p className="text-[9px] font-black text-slate-900/50 uppercase mb-1 tracking-widest">Perfekt</p>
                      <p className="font-black text-slate-950 text-sm tracking-tight">{word.perfekt}</p>
                    </div>
                  )}
                </div>
              )}

              {word.example && (
                <div className="bg-white/20 p-5 rounded-[32px] w-full border border-white/30 backdrop-blur-sm">
                  <p className="text-slate-900/40 font-black uppercase tracking-[0.2em] text-[8px] mb-2 flex items-center gap-2 justify-center">
                    <BookOpen className="w-3 h-3" /> Context
                  </p>
                  <p className="text-slate-950 font-bold italic leading-tight text-base">
                    "{word.example}"
                  </p>
                </div>
              )}
              
              {word.note && (
                <p className="text-slate-900/60 text-[10px] font-bold italic">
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
