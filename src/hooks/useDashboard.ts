import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/api';
import { API_ENDPOINTS } from '@/constants/endpoints';
import { FeedbackItem, FeedbackCategory } from '@/types/feedback';

export interface DashboardData {
  metrics: {
    totalFeedback: number;
    positiveFeedback: number;
    negativeFeedback: number;
    highPriorityFeedback: number;
    openActions: number;
    completedActions: number;
    unresolvedFeedback: number;
  };
  recentFeedback: FeedbackItem[];
  categoryBreakdown: {
    category: FeedbackCategory;
    count: number;
    percentage: number;
  }[];
}

export const useDashboardMetrics = () => {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const response = await api<DashboardData>({
        url: API_ENDPOINTS.DASHBOARD.BASE,
        method: 'GET',
      });
      return response.data;
    },
  });
};
