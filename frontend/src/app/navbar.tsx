'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Book, LayoutDashboard, LogOut, Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function Navbar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  // Hidden on marketing/auth pages, and on the review screen which is a focused,
  // full-screen study surface that should stay distraction-free.
  const isHiddenPage =
    pathname === '/login' || pathname === '/' || pathname === '/reset-password' || pathname.startsWith('/review');
  if (isHiddenPage) return null;

  const getNavItemClasses = (path: string) => cn(
    'flex items-center gap-2 px-5 py-2 rounded-2xl text-xs font-black uppercase tracking-widest transition-all',
    pathname === path
      ? 'bg-emerald-500 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
      : 'text-slate-400 hover:text-white hover:bg-white/5'
  );

  return (
    <>
    {/* Spacer: the nav is fixed, so reserve its height to keep it from covering page content. */}
    <div aria-hidden className="h-24 shrink-0" />
    <div className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <nav className="flex items-center gap-2 bg-slate-900/80 backdrop-blur-xl border border-white/10 p-2 rounded-[32px] shadow-2xl pointer-events-auto">
        <Link href="/dashboard" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-slate-950 shadow-lg">
          <Book className="w-6 h-6" />
        </Link>

        <div className="flex items-center gap-1 px-2">
          <Link href="/dashboard" className={getNavItemClasses('/dashboard')}>
            <LayoutDashboard className="w-4 h-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
          <Link href="/words/new" className={getNavItemClasses('/words/new')}>
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Wort</span>
          </Link>
        </div>

        <div className="h-6 w-px bg-white/10 mx-2" />

        <button
          onClick={logout}
          className="flex h-12 w-12 items-center justify-center rounded-2xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-all"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </nav>
    </div>
    </>
  );
}
