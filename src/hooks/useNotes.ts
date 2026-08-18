import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/api';
import { API_ENDPOINTS } from '@/constants/endpoints';
import { InternalNote } from '@/types/feedback';

export const useNotes = (feedbackId: string) => {
  return useQuery({
    queryKey: ['notes', feedbackId],
    queryFn: async () => {
      const response = await api<InternalNote[]>({
        url: API_ENDPOINTS.FEEDBACKS.NOTES,
        method: 'GET',
        pathParams: { id: feedbackId },
      });
      return response.data;
    },
    enabled: !!feedbackId,
  });
};

export const useCreateNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      feedbackId,
      content,
    }: {
      feedbackId: string;
      content: string;
    }) => {
      const response = await api<InternalNote>({
        url: API_ENDPOINTS.FEEDBACKS.NOTES,
        method: 'POST',
        pathParams: { id: feedbackId },
        data: { content },
      });
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['notes', variables.feedbackId],
      });
      queryClient.invalidateQueries({
        queryKey: ['feedbacks', 'detail', variables.feedbackId],
      });
    },
  });
};

export const useUpdateNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      feedbackId,
      content,
    }: {
      id: string;
      feedbackId: string;
      content: string;
    }) => {
      const response = await api<InternalNote>({
        url: API_ENDPOINTS.NOTES.DETAIL,
        method: 'PUT',
        pathParams: { id },
        data: { content },
      });
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['notes', variables.feedbackId],
      });
      queryClient.invalidateQueries({
        queryKey: ['feedbacks', 'detail', variables.feedbackId],
      });
    },
  });
};

export const useDeleteNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      feedbackId,
    }: {
      id: string;
      feedbackId: string;
    }) => {
      const response = await api<{ success: boolean }>({
        url: API_ENDPOINTS.NOTES.DETAIL,
        method: 'DELETE',
        pathParams: { id },
      });
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['notes', variables.feedbackId],
      });
      queryClient.invalidateQueries({
        queryKey: ['feedbacks', 'detail', variables.feedbackId],
      });
    },
  });
};
