'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';

export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
  }, []);

  const logout = useCallback(async () => {
    setIsLoggingOut(true);

    // Snappier transition delay
    await new Promise(resolve => setTimeout(resolve, 600));

    queryClient.clear();
    localStorage.removeItem('token');
    localStorage.removeItem('refresh_token');
    document.cookie = "vocab_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    setIsAuthenticated(false);
    setIsLoggingOut(false);
    router.push('/login');
  }, [router, queryClient]);

  const login = useCallback((token: string, refreshToken?: string) => {
    localStorage.setItem('token', token);
    if (refreshToken) {
      localStorage.setItem('refresh_token', refreshToken);
    }
    // 🛡️ SECURITY FIX: Hardened Cookie Flags
    const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `vocab_token=${token}; path=/; max-age=86400; SameSite=Strict${secureFlag}`;
    setIsAuthenticated(true);

    router.push('/dashboard');
  }, [router]);

  return {
    isAuthenticated,
    isLoggingOut,
    logout,
    login
  };
}
