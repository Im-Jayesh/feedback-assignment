import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/api';
import { API_ENDPOINTS } from '@/constants/endpoints';
import { ActionItem, ActionStatus, Priority } from '@/types/feedback';

export interface ActionFilters {
  feedbackId?: string;
  status?: ActionStatus | string;
  priority?: Priority | string;
  owner?: string;
  q?: string;
}

export const actionKeys = {
  all: ['actions'] as const,
  lists: () => [...actionKeys.all, 'list'] as const,
  list: (filters?: ActionFilters) => [...actionKeys.lists(), filters] as const,
};

export const useActions = (filters?: ActionFilters) => {
  return useQuery({
    queryKey: actionKeys.list(filters),
    queryFn: async () => {
      const response = await api<ActionItem[]>({
        url: API_ENDPOINTS.ACTIONS.BASE,
        method: 'GET',
        params: filters as Record<string, unknown>,
      });
      return response.data;
    },
  });
};

export const useCreateAction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<ActionItem> & { feedbackId: string }) => {
      const response = await api<ActionItem>({
        url: API_ENDPOINTS.ACTIONS.BASE,
        method: 'POST',
        data,
      });
      return response.data;
    },
    onSuccess: (action) => {
      queryClient.invalidateQueries({ queryKey: actionKeys.all });
      if (action?.feedbackId) {
        queryClient.invalidateQueries({
          queryKey: ['feedbacks', 'detail', action.feedbackId],
        });
      }
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['insights'] });
    },
  });
};

export const useUpdateAction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<ActionItem>;
    }) => {
      const response = await api<ActionItem>({
        url: API_ENDPOINTS.ACTIONS.DETAIL,
        method: 'PUT',
        pathParams: { id },
        data,
      });
      return response.data;
    },
    onSuccess: (action) => {
      queryClient.invalidateQueries({ queryKey: actionKeys.all });
      if (action?.feedbackId) {
        queryClient.invalidateQueries({
          queryKey: ['feedbacks', 'detail', action.feedbackId],
        });
      }
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['insights'] });
    },
  });
};

export const useDeleteAction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await api<{ success: boolean }>({
        url: API_ENDPOINTS.ACTIONS.DETAIL,
        method: 'DELETE',
        pathParams: { id },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: actionKeys.all });
      queryClient.invalidateQueries({ queryKey: ['feedbacks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['insights'] });
    },
  });
};
