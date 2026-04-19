import { motion, AnimatePresence } from 'framer-motion';

interface RatingSystemProps {
  onRate: (score: number) => void;
  isVisible: boolean;
}

export const RatingSystem = ({ onRate, isVisible }: RatingSystemProps) => {
  const scores = [
    { value: 1, label: 'Hard', color: 'bg-rose-500 shadow-rose-500/30' },
    { value: 2, label: 'Good', color: 'bg-orange-400 shadow-orange-400/30' },
    { value: 3, label: 'Okay', color: 'bg-amber-400 shadow-amber-400/30' },
    { value: 4, label: 'Easy', color: 'bg-emerald-400 shadow-emerald-400/30' },
    { value: 5, label: 'Super', color: 'bg-emerald-500 shadow-emerald-500/50 scale-110' },
  ];

  return (
    <div className="h-[160px] w-full flex items-center justify-center">
      <AnimatePresence mode="wait">
        {isVisible && (
          <motion.div 
            initial={{ y: 50, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", damping: 15, stiffness: 200 }}
            className="w-full max-w-xl grid grid-cols-5 gap-3 sm:gap-4 px-4 sm:px-0"
          >
            {scores.map((score, i) => (
              <motion.button
                key={score.value}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => onRate(score.value)}
                className={`
                  group relative flex flex-col items-center justify-center py-5 sm:py-7 rounded-[28px] font-black transition-all hover:scale-110 active:scale-95 border border-white/10 backdrop-blur-md text-slate-950
                  ${score.color}
                `}
              >
                <span className="text-xl sm:text-2xl mb-1">{score.value}</span>
                <span className="text-[8px] sm:text-[10px] uppercase tracking-widest opacity-70">{score.label}</span>
                
                {/* Glow Effect */}
                <div className={`absolute inset-0 rounded-[28px] opacity-0 group-hover:opacity-100 transition-opacity blur-xl -z-10 ${score.color}`} />
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
