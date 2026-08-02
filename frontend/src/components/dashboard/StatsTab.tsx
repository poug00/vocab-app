'use client';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3, TrendingUp, Calendar, Zap, Target } from 'lucide-react';
import { useMemo } from 'react';
import { cn } from '@/lib/utils';

export const StatsTab = () => {
  const { data: statsRaw, isLoading } = useQuery({
    queryKey: ['reviewStats'],
    queryFn: async () => {
      const res = await api.get('/review/stats');
      return res.data;
    }
  });

  const fullStats = useMemo(() => {
    if (!statsRaw) return [];

    // Generate the last 7 days including today. The backend groups review logs
    // by UTC date, so bucket in UTC here too — using local midnight + toISOString
    // rolls the date back a day in UTC+ timezones and never matches the backend
    // (which showed 0 reviews for users ahead of UTC).
    const days = [];
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setUTCDate(d.getUTCDate() - i);
      const dateStr = d.toISOString().split('T')[0];

      const found = statsRaw.find((s: any) => s.date === dateStr);
      days.push({
        date: dateStr,
        count: found ? found.count : 0,
        label: d.toLocaleDateString('de-DE', { weekday: 'short', timeZone: 'UTC' })
      });
    }
    return days;
  }, [statsRaw]);

  if (isLoading) return (
    <div className="p-20 text-center flex flex-col items-center gap-6">
       <div className="w-12 h-12 border-4 border-masculine border-t-transparent rounded-full animate-spin" />
       <p className="text-slate-400 font-black uppercase tracking-widest text-[10px] animate-pulse">Analysiere Fortschritt...</p>
    </div>
  );

  const totalReviews = fullStats.reduce((acc, curr) => acc + curr.count, 0);
  const maxCount = Math.max(...fullStats.map(s => s.count), 5);
  const activeDays = fullStats.filter(s => s.count > 0).length;

  return (
    <div className="space-y-12 pb-20">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-8 border-none shadow-masculine/10 bg-gradient-to-br from-masculine/5 to-transparent">
          <Zap className="w-8 h-8 text-masculine mb-4" />
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Total Reviews</p>
          <p className="text-4xl font-black text-slate-900 dark:text-white tabular-nums">{totalReviews}</p>
        </Card>

        <Card className="p-8 border-none shadow-neuter/10 bg-gradient-to-br from-neuter/5 to-transparent">
          <Target className="w-8 h-8 text-neuter mb-4" />
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Daily Avg</p>
          <p className="text-4xl font-black text-slate-900 dark:text-white tabular-nums">{Math.round(totalReviews / 7)}</p>
        </Card>

        <Card className="p-8 border-none shadow-accent/10 bg-gradient-to-br from-accent/5 to-transparent">
          <Calendar className="w-8 h-8 text-accent mb-4" />
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Activity</p>
          <p className="text-4xl font-black text-slate-900 dark:text-white tabular-nums">{activeDays}/7d</p>
        </Card>

        <Card className="p-8 border-none shadow-feminine/10 bg-gradient-to-br from-feminine/5 to-transparent">
          <TrendingUp className="w-8 h-8 text-feminine mb-4" />
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Growth</p>
          <p className="text-4xl font-black text-slate-900 dark:text-white tabular-nums">+{Math.min(totalReviews, 100)}%</p>
        </Card>
      </div>

      <Card className="p-10 border-none shadow-2xl bg-white dark:bg-slate-900">
        <div className="flex items-center gap-4 mb-16">
          <div className="p-3 rounded-2xl bg-masculine text-white shadow-xl shadow-masculine/20">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Review History</h3>
            <p className="text-slate-500 font-bold text-xs uppercase tracking-widest mt-1 opacity-60">Visualisierte Lernaktivität</p>
          </div>
        </div>

        <div className="h-72 flex items-end gap-3 sm:gap-8 px-4 border-b border-slate-100 dark:border-white/5 pb-8 relative">
          {fullStats.map((day, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-4 group relative">
              <div className="relative w-full flex flex-col items-center min-h-[4px]">
                <AnimatePresence>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileHover={{ opacity: 1, y: 0 }}
                    className="absolute -top-12 bg-slate-900 text-white text-[10px] font-black px-4 py-2 rounded-xl shadow-2xl pointer-events-none z-50 whitespace-nowrap"
                  >
                    {day.count} Wörter
                  </motion.div>
                </AnimatePresence>

                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(day.count / maxCount) * 100}%` }}
                  transition={{ delay: i * 0.05, type: 'spring', damping: 20, stiffness: 100 }}
                  className={cn(
                    "w-full max-w-[48px] rounded-t-2xl transition-all relative overflow-hidden group-hover:brightness-110 shadow-lg",
                    day.count > 0 ? "bg-masculine shadow-masculine/20" : "bg-slate-100 dark:bg-white/5 h-1"
                  )}
                >
                   {day.count > 0 && (
                     <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                   )}
                </motion.div>
              </div>
              <p className={cn(
                "text-[10px] font-black uppercase tracking-[0.2em] transition-colors",
                day.count > 0 ? "text-slate-900 dark:text-white" : "text-slate-400 opacity-40"
              )}>
                {day.label}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
