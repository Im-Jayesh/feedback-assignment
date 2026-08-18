import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/api';
import { API_ENDPOINTS } from '@/constants/endpoints';
import {
  FeedbackCategory,
  Sentiment,
  FeedbackSource,
  FeatureRequest,
  FeedbackItem,
  ActionItem,
} from '@/types/feedback';

export interface InsightsData {
  byCategory: {
    category: FeedbackCategory;
    count: number;
    percentage: number;
  }[];
  bySentiment: {
    sentiment: Sentiment;
    count: number;
    percentage: number;
  }[];
  bySource: {
    source: FeedbackSource;
    count: number;
    percentage: number;
  }[];
  topRisks: string[];
  topFeatureRequests: (FeatureRequest & {
    feedback: { id: string; title: string; customerName: string };
  })[];
  highPriorityFeedbacks: FeedbackItem[];
  openActions: (ActionItem & { feedback: { id: string; title: string } })[];
}

export const useProductInsights = () => {
  return useQuery({
    queryKey: ['insights'],
    queryFn: async () => {
      const response = await api<InsightsData>({
        url: API_ENDPOINTS.INSIGHTS.BASE,
        method: 'GET',
      });
      return response.data;
    },
  });
};
