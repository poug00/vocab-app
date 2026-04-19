'use client';
import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen, ArrowRight, Zap, Sparkles } from "lucide-react";

export default function Home() {
  return (
    <div className="relative isolate flex min-h-screen flex-col items-center justify-center px-4 overflow-hidden">
      
      <main className="mx-auto max-w-4xl text-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-12 flex justify-center"
        >
          <div className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-emerald-400 backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5" />
            Spaced Repetition inside
          </div>
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-6xl font-black tracking-tight text-white sm:text-8xl lg:text-9xl leading-[0.85]"
        >
          Lerne <span className="text-emerald-500 italic font-normal">Wörter</span>,<br />
          keine Listen.
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-12 mx-auto max-w-lg text-lg leading-relaxed text-slate-400 font-medium"
        >
          Organisiere deinen deutschen Wortschatz mit Stil. Meistere Artikel (der/die/das) und Verben mit einem System, das mit dir mitwächst.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-6"
        >
          <Link
            href="/login"
            className="group relative flex items-center gap-2 rounded-[24px] bg-emerald-500 px-10 py-5 text-lg font-black text-[#020617] transition-all hover:bg-emerald-400 hover:scale-105 active:scale-95 shadow-[0_0_40px_-10px_rgba(16,185,129,0.4)]"
          >
            Jetzt starten
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link 
            href="/login" 
            className="text-sm font-black uppercase tracking-widest text-slate-400 hover:text-white transition-colors"
          >
            Anmelden
          </Link>
        </motion.div>
      </main>

      {/* Decorative side text */}
      <div className="fixed bottom-12 left-12 hidden lg:block rotate-180 [writing-mode:vertical-lr] text-emerald-500/10 text-9xl font-black uppercase tracking-tighter select-none pointer-events-none">
        Wortschatz
      </div>
    </div>
  );
}
