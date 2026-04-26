'use client';
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from './Button';
import { AlertTriangle, RefreshCcw } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class RootErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    // Clear cookies and local storage to ensure a clean state
    document.cookie = "vocab_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    localStorage.clear();
    window.location.href = '/';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-slate-900 border border-white/5 rounded-[48px] p-12 shadow-2xl">
            <div className="w-20 h-20 bg-feminine/10 rounded-[32px] flex items-center justify-center mx-auto mb-8 text-feminine">
               <AlertTriangle className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-black text-white mb-4 tracking-tight">Etwas ging schief</h1>
            <p className="text-slate-400 mb-10 font-medium leading-relaxed">
              Ein unerwarteter Fehler ist aufgetreten. Wir haben den Cache geleert, um das Problem zu beheben.
            </p>
            <div className="space-y-4">
              <Button 
                variant="primary" 
                size="lg" 
                className="w-full bg-masculine"
                onClick={this.handleReset}
              >
                <RefreshCcw className="w-5 h-5 mr-2" /> App neu starten
              </Button>
              <button 
                onClick={() => window.location.reload()}
                className="text-xs font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors"
              >
                Seite einfach neu laden
              </button>
            </div>
            {process.env.NODE_ENV === 'development' && (
              <div className="mt-8 p-4 bg-black/40 rounded-2xl text-left overflow-auto max-h-40 text-[10px] font-mono text-rose-400">
                {this.state.error?.toString()}
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
