import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/api';
import { API_ENDPOINTS } from '@/constants/endpoints';
import {
  FeedbackItem,
  FeedbackFilters,
  AIAnalysis,
  FeatureRequest,
} from '@/types/feedback';

export const feedbackKeys = {
  all: ['feedbacks'] as const,
  lists: () => [...feedbackKeys.all, 'list'] as const,
  list: (filters?: FeedbackFilters) =>
    [...feedbackKeys.lists(), filters] as const,
  details: () => [...feedbackKeys.all, 'detail'] as const,
  detail: (id: string) => [...feedbackKeys.details(), id] as const,
};

export const useFeedbacks = (filters?: FeedbackFilters) => {
  return useQuery({
    queryKey: feedbackKeys.list(filters),
    queryFn: async () => {
      const response = await api<FeedbackItem[]>({
        url: API_ENDPOINTS.FEEDBACKS.BASE,
        method: 'GET',
        params: filters as Record<string, unknown>,
      });
      return response;
    },
  });
};

export const useFeedbackDetail = (id: string) => {
  return useQuery({
    queryKey: feedbackKeys.detail(id),
    queryFn: async () => {
      const response = await api<FeedbackItem>({
        url: API_ENDPOINTS.FEEDBACKS.DETAIL,
        method: 'GET',
        pathParams: { id },
      });
      return response.data;
    },
    enabled: !!id,
  });
};

export const useCreateFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const isFormData = data instanceof FormData;
      const response = await api<FeedbackItem>({
        url: API_ENDPOINTS.FEEDBACKS.BASE,
        method: 'POST',
        data,
        isFormData,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feedbackKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['insights'] });
    },
  });
};

export const useUpdateFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await api<FeedbackItem>({
        url: API_ENDPOINTS.FEEDBACKS.DETAIL,
        method: 'PUT',
        pathParams: { id },
        data,
      });
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: feedbackKeys.detail(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: feedbackKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['insights'] });
    },
  });
};

export const useDeleteFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await api<{ success: boolean }>({
        url: API_ENDPOINTS.FEEDBACKS.DETAIL,
        method: 'DELETE',
        pathParams: { id },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: feedbackKeys.all });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['insights'] });
    },
  });
};

export const useAnalyzeFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (feedbackId: string) => {
      const response = await api<{
        analysis: AIAnalysis;
        featureRequests: FeatureRequest[];
      }>({
        url: API_ENDPOINTS.FEEDBACKS.ANALYZE,
        method: 'POST',
        pathParams: { id: feedbackId },
      });
      return response.data;
    },
    onSuccess: (_, feedbackId) => {
      queryClient.invalidateQueries({
        queryKey: feedbackKeys.detail(feedbackId),
      });
      queryClient.invalidateQueries({ queryKey: feedbackKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['insights'] });
    },
  });
};
