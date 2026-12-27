import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { api } from '@/lib/api';

export function useReview(folderId: string) {
  const queryClient = useQueryClient();
  const [sessionCount, setSessionCount] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [forceReview, setForceReview] = useState(false);

  const { data: word, isLoading, refetch } = useQuery({
    queryKey: ['reviewWord', folderId, forceReview],
    queryFn: async () => {
      try {
        const res = await api.get(`/review/folders/${folderId}${forceReview ? '?force=true' : ''}`);
        return res.data;
      } catch (err) {
        // 404 means "nothing (left) to review". Resolve to null rather than throw:
        // on a failed refetch react-query keeps the previous data, which left the
        // just-rated last card on screen to be rated (and rescheduled) again.
        if (isAxiosError(err) && err.response?.status === 404) return null;
        throw err;
      }
    },
    staleTime: 0,
    gcTime: 0,
    enabled: !isTransitioning,
    retry: false,
  });


  const rateMutation = useMutation({
    mutationFn: async (score: number) => {
      if (!word) return;
      // In practice mode the backend logs ratings on not-yet-due words without
      // rescheduling them, so cramming doesn't distort the real schedule.
      return api.post(`/review`, { word_id: word.id, folder_id: folderId, score, practice: forceReview });
    },
    onMutate: () => {
      setIsTransitioning(true);
      setIsFlipped(false);
    },
    onSuccess: () => {
      setSessionCount(prev => prev + 1);
      // Fetch the next word almost immediately (the API is single-digit ms). The
      // short delay only lets the card's flip-back animation finish; it is not a
      // wait on the network.
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['reviewWord', folderId] });
        setIsTransitioning(false);
      }, 150);
      // Keep folder stats (due/learned counts) fresh without blocking the card.
      queryClient.invalidateQueries({ queryKey: ['folder', folderId] });
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      queryClient.invalidateQueries({ queryKey: ['reviewStats'] });
    },
    onError: () => {
      setIsTransitioning(false);
    }
  });

  const handleRate = (score: number) => {
    if (rateMutation.isPending || isTransitioning) return;
    rateMutation.mutate(score);
  };

  return {
    word: isTransitioning ? null : word,
    isLoading: isLoading || isTransitioning,
    isFlipped,
    setIsFlipped,
    sessionCount,
    handleRate,
    isRating: rateMutation.isPending || isTransitioning,
    forceReview,
    setForceReview
  };
}
