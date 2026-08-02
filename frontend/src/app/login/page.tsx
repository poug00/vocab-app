'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Sparkles, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Dialog } from '@/components/ui/Dialog';
import { useMutation } from '@tanstack/react-query';
import { cn, getApiErrorMessage } from '@/lib/utils';

// Password reset requires email delivery, which isn't wired yet. Keep the flow
// hidden until an email provider is configured (Phase 1) so users don't hit a
// dead end. Flip on with NEXT_PUBLIC_PASSWORD_RESET_ENABLED=true.
const passwordResetEnabled = process.env.NEXT_PUBLIC_PASSWORD_RESET_ENABLED === 'true';

export default function LoginPage() {
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotDialog, setShowForgotDialog] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState(false);

  const forgotPasswordMutation = useMutation({
    mutationFn: (email: string) => api.post('/auth/forgot-password', { email }),
    onSuccess: () => {
      setForgotSuccess(true);
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isLogin) {
        const formData = new URLSearchParams();
        formData.append('username', email);
        formData.append('password', password);

        const res = await api.post('/auth/login', formData);
        login(res.data.access_token, res.data.refresh_token);
      } else {
        await api.post('/auth/register', { email, password });
        setIsLogin(true);
        setError('Registrierung erfolgreich! Bitte logge dich ein.');
      }
    } catch (err: unknown) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotSubmit = () => {
    if (forgotEmail.trim()) {
      forgotPasswordMutation.mutate(forgotEmail);
    }
  };

  const inputClasses = "w-full border-2 border-slate-100 bg-slate-50 p-4 pl-12 rounded-2xl text-slate-900 dark:text-white dark:bg-slate-800/50 dark:border-white/5 outline-none focus:border-masculine focus:ring-4 focus:ring-masculine/10 transition-all placeholder:text-slate-300 font-bold";
  const labelClasses = "block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1";

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#020617] selection:bg-masculine selection:text-white">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-masculine rounded-[32px] text-white shadow-2xl shadow-masculine/20 mb-8">
            <Sparkles className="w-10 h-10" />
          </div>
          <h1 className="text-5xl font-black text-slate-900 dark:text-white mb-2 tracking-tighter leading-none">Wortschatz</h1>
          <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">Vokabeltrainer</p>

        </div>

        <Card className="p-10 border-none shadow-2xl bg-white dark:bg-slate-900 rounded-[48px]">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-10 text-center tracking-tight">
            {isLogin ? 'Willkommen zurück!' : 'Konto erstellen'}
          </h2>

          {error && (
            <div className={`p-6 rounded-[24px] mb-8 text-sm font-bold border flex flex-col items-center text-center gap-3 animate-in fade-in slide-in-from-top-4 ${
              error.includes('erfolgreich')
                ? 'bg-neuter/10 text-neuter border-neuter/20'
                : 'bg-feminine/10 text-feminine border-feminine/20'
            }`}>
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                error.includes('erfolgreich') ? 'bg-neuter text-white' : 'bg-feminine text-white'
              }`}>
                {error.includes('erfolgreich') ? <Sparkles className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
              </div>
              <p>{error}</p>
              {error.includes('erfolgreich') && (
                <Button variant="primary" size="sm" onClick={() => { setIsLogin(true); setError(''); }} className="mt-2 bg-neuter hover:bg-neuter/90">
                   Jetzt einloggen
                </Button>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="relative">
              <label className={labelClasses}>Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@beispiel.de"
                  className={inputClasses}
                  required
                />
              </div>
            </div>
            <div className="relative">
              <div className="flex justify-between items-center mb-2 px-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Passwort</label>
                {isLogin && passwordResetEnabled && (
                  <button
                    type="button"
                    onClick={() => {
                      setForgotSuccess(false);
                      setForgotEmail('');
                      setShowForgotDialog(true);
                    }}
                    className="text-[10px] font-black text-masculine hover:underline uppercase tracking-widest"
                  >
                    Vergessen?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputClasses}
                  required
                />
              </div>
              {!isLogin && (
                <p className="mt-3 text-[9px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed px-1">
                  Mind. 8 Zeichen (Groß/Klein, Zahl & Sonderzeichen)
                </p>
              )}
            </div>

            <Button
              type="submit"
              isLoading={isLoading}
              size="xl"
              className="w-full shadow-2xl shadow-masculine/20 bg-masculine hover:bg-masculine/90 py-6 rounded-[24px]"
            >
              <span className="text-lg">{isLogin ? 'Einloggen' : 'Registrieren'}</span>
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </form>

          <div className="text-center mt-10">
            <p className="text-slate-400 font-bold text-sm tracking-tight">
              {isLogin ? "Noch kein Konto? " : "Bereits registriert? "}
              <button
                onClick={() => { setIsLogin(!isLogin); setError(''); }}
                className="text-masculine font-black hover:underline underline-offset-4 ml-1"
              >
                {isLogin ? 'Hier registrieren' : 'Hier einloggen'}
              </button>
            </p>
          </div>
        </Card>
      </div>

      <Dialog
        isOpen={showForgotDialog}
        onClose={() => setShowForgotDialog(false)}
        title={forgotSuccess ? "Email gesendet" : "Passwort vergessen?"}
        description={forgotSuccess
          ? "Falls ein Konto mit dieser Email existiert, haben wir einen Reset-Link gesendet."
          : "Kein Problem! Gib deine Email ein und wir senden dir einen Link zum Zurücksetzen."
        }

        variant={forgotSuccess ? "success" : "info"}
        confirmLabel={forgotSuccess ? "Schließen" : "Link anfordern"}
        onConfirm={forgotSuccess ? () => setShowForgotDialog(false) : handleForgotSubmit}
        isLoading={forgotPasswordMutation.isPending}
      >
        {!forgotSuccess && (
          <div className="w-full text-left">
            <label className={labelClasses}>Deine Email-Adresse</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
              <input
                type="email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className={cn(inputClasses, "py-3")}
                placeholder="email@beispiel.de"
                autoFocus
              />
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
