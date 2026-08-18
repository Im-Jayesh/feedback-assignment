import {
  FeedbackCategory,
  FeedbackStatus,
  FeedbackSource,
  Sentiment,
  Priority,
  ActionStatus,
} from '@/types/feedback';

export const FEEDBACK_CATEGORIES: {
  label: string;
  value: FeedbackCategory;
  description: string;
}[] = [
  { label: 'Bug', value: 'BUG', description: 'Functional defects or crashes' },
  {
    label: 'Feature Request',
    value: 'FEATURE_REQUEST',
    description: 'New capabilities or enhancements',
  },
  {
    label: 'Usability',
    value: 'USABILITY',
    description: 'UI/UX friction or ergonomics',
  },
  {
    label: 'Performance',
    value: 'PERFORMANCE',
    description: 'Speed, latency, or throughput issues',
  },
  {
    label: 'Billing',
    value: 'BILLING',
    description: 'Invoicing, pricing, or checkout questions',
  },
  {
    label: 'Customer Service',
    value: 'CUSTOMER_SERVICE',
    description: 'Support experience feedback',
  },
  {
    label: 'Product Experience',
    value: 'PRODUCT_EXPERIENCE',
    description: 'General satisfaction or feedback',
  },
  { label: 'Other', value: 'OTHER', description: 'Uncategorized feedback' },
];

export const FEEDBACK_STATUSES: {
  label: string;
  value: FeedbackStatus;
  isResolved: boolean;
}[] = [
  { label: 'New', value: 'NEW', isResolved: false },
  { label: 'In Review', value: 'IN_REVIEW', isResolved: false },
  { label: 'In Progress', value: 'IN_PROGRESS', isResolved: false },
  { label: 'Resolved', value: 'RESOLVED', isResolved: true },
  { label: 'Closed', value: 'CLOSED', isResolved: true },
];

export const FEEDBACK_SOURCES: {
  label: string;
  value: FeedbackSource;
}[] = [
  { label: 'Customer Support', value: 'CUSTOMER_SUPPORT' },
  { label: 'Survey', value: 'SURVEY' },
  { label: 'Product Review', value: 'PRODUCT_REVIEW' },
  { label: 'Sales Team', value: 'SALES_TEAM' },
  { label: 'Direct Feedback', value: 'DIRECT_FEEDBACK' },
  { label: 'Internal Team', value: 'INTERNAL_TEAM' },
  { label: 'Other', value: 'OTHER' },
];

export const SENTIMENTS: {
  label: string;
  value: Sentiment;
}[] = [
  { label: 'Very Positive', value: 'VERY_POSITIVE' },
  { label: 'Positive', value: 'POSITIVE' },
  { label: 'Neutral', value: 'NEUTRAL' },
  { label: 'Negative', value: 'NEGATIVE' },
  { label: 'Frustrated', value: 'FRUSTRATED' },
  { label: 'Undetermined', value: 'UNDETERMINED' },
];

export const PRIORITIES: {
  label: string;
  value: Priority;
  isUrgent: boolean;
}[] = [
  { label: 'High Priority', value: 'HIGH', isUrgent: true },
  { label: 'Medium Priority', value: 'MEDIUM', isUrgent: false },
  { label: 'Low Priority', value: 'LOW', isUrgent: false },
  { label: 'Undetermined', value: 'UNDETERMINED', isUrgent: false },
];

export const ACTION_STATUSES: {
  label: string;
  value: ActionStatus;
}[] = [
  { label: 'Open', value: 'OPEN' },
  { label: 'In Progress', value: 'IN_PROGRESS' },
  { label: 'Blocked', value: 'BLOCKED' },
  { label: 'Completed', value: 'COMPLETED' },
];
