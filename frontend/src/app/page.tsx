'use client';
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

export default function Home() {
  return (
    <div className="relative isolate flex min-h-screen flex-col items-center justify-center px-4 overflow-hidden bg-[#020617]">
      <div className="absolute -top-32 -right-32 w-[760px] h-[760px] rounded-full bg-[radial-gradient(circle,rgba(94,137,237,0.12)_0%,transparent_65%)] -z-10 pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-[760px] h-[760px] rounded-full bg-[radial-gradient(circle,rgba(239,110,165,0.07)_0%,transparent_65%)] -z-10 pointer-events-none" />

      <main className="mx-auto max-w-5xl text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-12 flex justify-center"
        >
          <div className="flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-6 py-2 text-xs font-black uppercase tracking-[0.1em] text-accent backdrop-blur-md shadow-xl">
            Modern Language Learning
          </div>

        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-6xl font-black tracking-tight text-white sm:text-8xl lg:text-[10rem] leading-[1.1] mb-8"
        >
          Lerne <span className="text-masculine">Wörter</span>,<br />
          keine <span className="text-feminine italic font-serif font-normal">Listen</span>.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-12 mx-auto max-w-2xl text-xl leading-relaxed text-slate-400 font-medium"
        >
          Organisiere deinen deutschen Wortschatz mit Stil. Meistere <span className="text-masculine font-black">der</span>, <span className="text-feminine font-black">die</span>, <span className="text-neuter font-black">das</span> und komplexe Verben.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-8"
        >
          <Link
            href="/login"
            className="group relative flex items-center gap-3 rounded-[24px] bg-masculine px-12 py-5 text-xl font-black text-white transition-all hover:bg-masculine/90 hover:scale-105 active:scale-95 shadow-2xl shadow-masculine/20"
          >
            Jetzt starten
            <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-2" />
          </Link>
          <Link href="/login" className="text-sm font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">
            Einloggen
          </Link>
        </motion.div>
      </main>
    </div>
  );
}
