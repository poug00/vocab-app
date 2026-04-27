'use client';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Lock, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return setError('Passwörter stimmen nicht überein');
    }
    if (!token) {
      return setError('Ungültiger oder fehlender Token');
    }

    setError('');
    setIsLoading(true);

    try {
      await api.post('/auth/reset-password', {
        token,
        new_password: password
      });
      setIsSuccess(true);
      setTimeout(() => router.push('/login'), 3000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Fehler beim Zurücksetzen des Passworts');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <Card className="p-12 text-center bg-white dark:bg-slate-900 rounded-[48px] shadow-2xl border-none">
        <div className="w-20 h-20 bg-neuter/10 rounded-[32px] flex items-center justify-center mx-auto mb-8 text-neuter">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">Erfolgreich!</h2>
        <p className="text-slate-500 font-medium mb-8">Dein Passwort wurde aktualisiert. Du wirst in Kürze zum Login weitergeleitet.</p>
        <Button onClick={() => router.push('/login')} className="w-full bg-masculine">
          Zum Login
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-10 bg-white dark:bg-slate-900 rounded-[48px] shadow-2xl border-none w-full max-w-md">
      <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-10 text-center tracking-tight">Neues Passwort vergeben</h2>
      
      {error && (
        <div className="p-5 rounded-2xl mb-8 text-sm font-bold border bg-feminine/10 text-feminine border-feminine/20 flex items-center gap-3">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div>
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Neues Passwort</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border-2 border-slate-100 bg-slate-50 p-4 pl-12 rounded-2xl text-slate-900 dark:text-white dark:bg-slate-800/50 outline-none focus:border-masculine font-bold"
              required
            />
          </div>
          <p className="mt-2 text-[9px] text-slate-400 font-bold uppercase tracking-widest px-1">
             Mind. 8 Zeichen (Groß/Klein, Zahl & Sonderzeichen)
          </p>
        </div>

        <div>
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Passwort bestätigen</label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full border-2 border-slate-100 bg-slate-50 p-4 pl-12 rounded-2xl text-slate-900 dark:text-white dark:bg-slate-800/50 outline-none focus:border-masculine font-bold"
              required
            />
          </div>
        </div>

        <Button
          type="submit"
          isLoading={isLoading}
          size="xl"
          className="w-full bg-masculine hover:bg-masculine/90 py-6 rounded-[24px]"
        >
          Passwort speichern
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </form>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#020617]">
      <Suspense fallback={<div className="text-white font-bold animate-pulse">Laden...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
