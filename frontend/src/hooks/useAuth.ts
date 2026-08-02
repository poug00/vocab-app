'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { clearSession, getAccessToken, setSession } from '@/lib/auth';

export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    setIsAuthenticated(!!getAccessToken());
  }, []);

  const logout = useCallback(() => {
    setIsLoggingOut(true);
    clearSession();
    queryClient.clear();
    setIsAuthenticated(false);
    router.replace('/login');
    setIsLoggingOut(false);
  }, [router, queryClient]);

  const login = useCallback((token: string, refreshToken?: string) => {
    setSession(token, refreshToken);
    setIsAuthenticated(true);
    router.replace('/dashboard');
  }, [router]);

  return {
    isAuthenticated,
    isLoggingOut,
    logout,
    login
  };
}
