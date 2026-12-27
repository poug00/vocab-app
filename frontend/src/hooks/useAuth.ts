'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { clearSession, getAccessToken, getRefreshToken, setSession } from '@/lib/auth';
import { api } from '@/lib/api';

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
    // Revoke the session server-side so the refresh token can't be reused.
    // Fire-and-forget: local sign-out must not wait on (or fail with) the network.
    const refreshToken = getRefreshToken();
    if (refreshToken) api.post('/auth/logout', { refresh_token: refreshToken }).catch(() => {});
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
