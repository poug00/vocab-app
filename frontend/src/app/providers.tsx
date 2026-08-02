'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useState } from 'react';

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Serve cached data instantly; refetch in the background after 30s.
            staleTime: 30 * 1000,
            gcTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
            // Never retry client errors (401/403/404 etc.) — retrying a 404 just
            // added seconds of backoff before the UI could react. Retry a
            // transient server/network error once, quickly.
            retry: (failureCount, error) => {
              const status = (error as AxiosError)?.response?.status;
              if (status && status >= 400 && status < 500) return false;
              return failureCount < 1;
            },
            retryDelay: 500,
          },
          mutations: {
            retry: false,
          },
        },
      })
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
