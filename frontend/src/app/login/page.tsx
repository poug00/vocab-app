'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Sparkles, Mail, Lock, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isLogin) {
        // OAuth2 expects form data
        const formData = new URLSearchParams();
        formData.append('username', email);
        formData.append('password', password);
        
        const res = await api.post('/auth/login', formData);
        localStorage.setItem('token', res.data.access_token);
        router.push('/dashboard');
      } else {
        await api.post('/auth/register', { email, password });
        setIsLogin(true); // Switch to login after successful registration
        setError('Registrierung erfolgreich! Bitte logge dich ein.');
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Ein Fehler ist aufgetreten');
    } finally {
      setIsLoading(false);
    }
  };

  const inputClasses = "w-full border-2 border-slate-200 bg-white p-4 pl-12 rounded-2xl text-slate-900 dark:text-white dark:bg-slate-800 dark:border-white/5 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-500/10 transition-all placeholder:text-slate-300 font-bold";
  const labelClasses = "block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1";

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-[24px] text-white shadow-xl shadow-indigo-200 mb-6">
            <Sparkles className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Wortschatz</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Lerne Deutsch mit Stil</p>
        </div>

        <Card className="p-10 border-none shadow-indigo-100/20">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-8 text-center">
            {isLogin ? 'Willkommen zurück!' : 'Konto erstellen'}
          </h2>
          
          {error && (
            <div className={`p-5 rounded-2xl mb-8 text-sm font-bold border flex items-center gap-3 ${
              error.includes('erfolgreich') 
                ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' 
                : 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'
            }`}>
              <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${
                error.includes('erfolgreich') ? 'bg-emerald-600' : 'bg-rose-600'
              }`} />
              {error}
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
              <label className={labelClasses}>Passwort</label>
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
            </div>

            <Button
              type="submit"
              isLoading={isLoading}
              size="xl"
              className="w-full shadow-indigo-200"
            >
              {isLogin ? 'Einloggen' : 'Registrieren'} <ArrowRight className="w-5 h-5" />
            </Button>
          </form>

          <div className="text-center mt-10">
            <p className="text-slate-400 font-bold text-sm">
              {isLogin ? "Noch kein Konto? " : "Bereits registriert? "}
              <button 
                onClick={() => { setIsLogin(!isLogin); setError(''); }}
                className="text-indigo-600 font-black hover:underline underline-offset-4 ml-1"
              >
                {isLogin ? 'Hier registrieren' : 'Hier einloggen'}
              </button>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
