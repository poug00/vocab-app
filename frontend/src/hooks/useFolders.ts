import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function useFolders() {
  const queryClient = useQueryClient();

  const { data: folders, isLoading, error } = useQuery({
    queryKey: ['folders'],
    queryFn: async () => {
      const res = await api.get('/folders');
      return res.data;
    }
  });

  const createFolder = useMutation({
    mutationFn: async (name: string) => {
      return api.post('/folders', { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    }
  });

  return {
    folders,
    isLoading,
    error,
    createFolder
  };
}
