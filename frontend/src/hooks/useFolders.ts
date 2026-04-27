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
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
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
