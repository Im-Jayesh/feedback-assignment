export type FeedbackSource =
  | 'CUSTOMER_SUPPORT'
  | 'SURVEY'
  | 'PRODUCT_REVIEW'
  | 'SALES_TEAM'
  | 'DIRECT_FEEDBACK'
  | 'INTERNAL_TEAM'
  | 'OTHER';

export type FeedbackCategory =
  | 'BUG'
  | 'FEATURE_REQUEST'
  | 'USABILITY'
  | 'PERFORMANCE'
  | 'BILLING'
  | 'CUSTOMER_SERVICE'
  | 'PRODUCT_EXPERIENCE'
  | 'OTHER';

export type FeedbackStatus =
  | 'NEW'
  | 'IN_REVIEW'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'CLOSED';

export type FeedbackType =
  | 'BUG_REPORT'
  | 'FEATURE_REQUEST'
  | 'COMPLAINT'
  | 'SUGGESTION'
  | 'POSITIVE_FEEDBACK'
  | 'GENERAL_FEEDBACK'
  | 'UNDETERMINED';

export type Sentiment =
  | 'VERY_POSITIVE'
  | 'POSITIVE'
  | 'NEUTRAL'
  | 'NEGATIVE'
  | 'FRUSTRATED'
  | 'UNDETERMINED';

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'UNDETERMINED';

export type AnalysisStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export type ActionStatus = 'OPEN' | 'IN_PROGRESS' | 'BLOCKED' | 'COMPLETED';

export interface KeyInsight {
  insight: string;
  type: string;
}

export interface AIAnalysis {
  id: string;
  feedbackId: string;
  status: AnalysisStatus;
  summary: string | null;
  category?: FeedbackCategory | null;
  feedbackType: FeedbackType | null;
  sentiment: Sentiment | null;
  priority: Priority | null;
  productArea: string | null;
  keyInsights: string | null; // JSON string
  risks: string | null; // JSON string
  recommendedActions: string | null; // JSON string
  errorMessage: string | null;
  rawResponse: string | null;
  analyzedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FeatureRequest {
  id: string;
  feedbackId: string;
  description: string;
  reason: string | null;
  customerImpact: string | null;
  priority: Priority;
  status: string;
  createdAt: string;
}

export interface ActionItem {
  id: string;
  feedbackId: string;
  description: string;
  owner: string;
  dueDate: string | null;
  priority: Priority;
  status: ActionStatus;
  createdAt: string;
  updatedAt: string;
  feedback?: {
    id: string;
    title: string;
    category: FeedbackCategory;
    customerName?: string;
  };
}

export interface InternalNote {
  id: string;
  feedbackId: string;
  content: string;
  createdById: string;
  createdAt: string;
  createdBy?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface FeedbackItem {
  id: string;
  title: string;
  customerName: string;
  customerEmail: string;
  feedbackDate: string;
  source: FeedbackSource;
  content: string;
  category: FeedbackCategory;
  status: FeedbackStatus;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    name: string;
    email: string;
  };
  analysis?: AIAnalysis | null;
  featureRequests?: FeatureRequest[];
  actions?: ActionItem[];
  notes?: InternalNote[];
  _count?: {
    actions: number;
    notes: number;
    featureRequests: number;
  };
}

export interface FeedbackFilters {
  q?: string;
  search?: string;
  category?: FeedbackCategory | string;
  status?: FeedbackStatus | string;
  source?: FeedbackSource | string;
  sentiment?: Sentiment | string;
  priority?: Priority | string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}
