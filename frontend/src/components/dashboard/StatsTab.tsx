'use client';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3, TrendingUp, Calendar, Zap } from 'lucide-react';

export const StatsTab = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['reviewStats'],
    queryFn: async () => {
      const res = await api.get('/review/stats');
      return res.data;
    }
  });

  if (isLoading) return <div className="p-20 text-center animate-pulse text-slate-400 font-bold">Statistiken werden berechnet...</div>;

  const maxCount = Math.max(...(stats?.map((s: any) => s.count) || [1]), 1);

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="p-8 border-none shadow-indigo-100/20 bg-gradient-to-br from-indigo-500/5 to-transparent">
          <Zap className="w-8 h-8 text-indigo-600 mb-4" />
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Total Reviews</p>
          <p className="text-4xl font-black text-slate-900 dark:text-white">
            {stats?.reduce((acc: number, curr: any) => acc + curr.count, 0) || 0}
          </p>
        </Card>
        
        <Card className="p-8 border-none shadow-emerald-100/20 bg-gradient-to-br from-emerald-500/5 to-transparent">
          <TrendingUp className="w-8 h-8 text-emerald-600 mb-4" />
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Daily Average</p>
          <p className="text-4xl font-black text-slate-900 dark:text-white">
            {Math.round((stats?.reduce((acc: number, curr: any) => acc + curr.count, 0) || 0) / (stats?.length || 1))}
          </p>
        </Card>

        <Card className="p-8 border-none shadow-amber-100/20 bg-gradient-to-br from-amber-500/5 to-transparent">
          <Calendar className="w-8 h-8 text-amber-600 mb-4" />
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">Active Days</p>
          <p className="text-4xl font-black text-slate-900 dark:text-white">{stats?.length || 0}</p>
        </Card>
      </div>

      <Card className="p-10 border-none shadow-indigo-100/20">
        <div className="flex items-center gap-4 mb-12">
          <BarChart3 className="w-6 h-6 text-indigo-600" />
          <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Lernaktivität (Letzte 7 Tage)</h3>
        </div>

        <div className="h-64 flex items-end gap-3 sm:gap-6">
          {stats?.map((day: any, i: number) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-4 group">
              <div className="relative w-full flex flex-col items-center">
                <AnimatePresence>
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    whileHover={{ opacity: 1, y: 0 }}
                    className="absolute -top-10 bg-slate-900 text-white text-[10px] font-black px-3 py-1.5 rounded-lg shadow-xl pointer-events-none"
                  >
                    {day.count} Wörter
                  </motion.div>
                </AnimatePresence>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(day.count / maxCount) * 100}%` }}
                  transition={{ delay: i * 0.1, type: 'spring', damping: 15 }}
                  className="w-full max-w-[40px] bg-indigo-600 rounded-t-2xl group-hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-100"
                />
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">
                {new Date(day.date).toLocaleDateString('de-DE', { weekday: 'short' })}
              </p>
            </div>
          ))}
          {(!stats || stats.length === 0) && (
            <div className="w-full h-full flex items-center justify-center text-slate-300 font-bold border-2 border-dashed border-slate-100 rounded-[32px]">
              Noch keine Daten vorhanden
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
