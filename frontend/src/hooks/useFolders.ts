import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function useFolders() {
  const queryClient = useQueryClient();

  const { data: folders, isLoading, error } = useQuery({
    queryKey: ['folders'],
    queryFn: async () => {
      const res = await api.get('/folders');
      return res.data;
    },
    // Inherits global defaults (staleTime 30s, no refetch-on-focus). Refetching
    // on mount when stale keeps folder counts fresh after adding words/reviews,
    // while still serving the cache instantly on quick back-and-forth nav.
  });

  const createFolder = useMutation({
    mutationFn: async (name: string) => {
      return api.post('/folders', { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    }
  });

  const deleteFolder = useMutation({
    mutationFn: async (id: string) => {
      return api.delete(`/folders/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    }
  });

  const updateFolder = useMutation({
    mutationFn: async ({ id, name }: { id: string, name: string }) => {
      return api.put(`/folders/${id}`, { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    }
  });

  return {
    folders,
    isLoading,
    error,
    createFolder,
    deleteFolder,
    updateFolder
  };
}
