import { GraduationCap, BarChart3, Clock, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { motion } from 'framer-motion';

interface FolderStatsProps {
  wordCount: number;
  learnedCount: number;
  dueCount: number;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 },
  visible: { opacity: 1, scale: 1, y: 0 },
};

export const FolderStats = ({ wordCount, learnedCount, dueCount }: FolderStatsProps) => {
  const learnedPercentage = Math.round((learnedCount / (wordCount || 1)) * 100);

  const stats = [
    { 
      label: 'Gesamt', 
      value: wordCount,
      suffix: 'Wörter',
      icon: GraduationCap, 
      bgColor: 'bg-indigo-50 dark:bg-indigo-500/10', 
      textColor: 'text-indigo-600 dark:text-indigo-400',
      gradient: 'from-indigo-500/5 to-transparent'
    },
    { 
      label: 'Gelernt', 
      value: learnedPercentage,
      suffix: '%',
      icon: BarChart3, 
      bgColor: 'bg-emerald-50 dark:bg-emerald-500/10', 
      textColor: 'text-emerald-600 dark:text-emerald-400',
      gradient: 'from-emerald-500/5 to-transparent'
    },
    { 
      label: 'Fällig', 
      value: dueCount,
      suffix: 'Heute',
      icon: Clock, 
      bgColor: dueCount > 0 ? 'bg-amber-50 dark:bg-amber-500/10' : 'bg-slate-50 dark:bg-slate-500/10', 
      textColor: dueCount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400 dark:text-slate-400',
      gradient: dueCount > 0 ? 'from-amber-500/5 to-transparent' : 'from-slate-500/5 to-transparent'
    },
  ];

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="grid grid-cols-1 sm:grid-cols-3 gap-6"
    >
      {stats.map((stat, i) => (
        <motion.div key={i} variants={itemVariants}>
          <Card className={`relative overflow-hidden flex items-center gap-6 p-6 border-2 border-slate-100/50 dark:border-white/5 shadow-xl shadow-slate-200/20 dark:shadow-none bg-gradient-to-br ${stat.gradient}`}>
            <div className={`${stat.bgColor} ${stat.textColor} p-4 rounded-2xl shadow-inner relative z-10`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div className="relative z-10">
              <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.2em] mb-1.5">{stat.label}</p>
              <div className="flex items-baseline gap-1.5">
                <p className="text-3xl font-black text-slate-900 dark:text-white tabular-nums">{stat.value}</p>
                <span className="text-xs font-bold text-slate-400">{stat.suffix}</span>
              </div>
            </div>
            {/* Decorative background element */}
            <TrendingUp className="absolute -right-4 -bottom-4 w-24 h-24 text-slate-100 dark:text-white/5 -rotate-12 pointer-events-none" />
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
};
