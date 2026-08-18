import { z } from 'zod';

export const AIAnalysisSchema = z.object({
  summary: z
    .string()
    .describe(
      'A concise 1-2 sentence executive summary of the customer feedback'
    ),
  category: z
    .enum([
      'BUG',
      'FEATURE_REQUEST',
      'USABILITY',
      'PERFORMANCE',
      'BILLING',
      'CUSTOMER_SERVICE',
      'PRODUCT_EXPERIENCE',
      'OTHER',
    ])
    .describe('The primary operational category of the feedback'),
  feedbackType: z
    .enum([
      'BUG_REPORT',
      'FEATURE_REQUEST',
      'COMPLAINT',
      'SUGGESTION',
      'POSITIVE_FEEDBACK',
      'GENERAL_FEEDBACK',
      'UNDETERMINED',
    ])
    .describe('The functional classification of the customer submission'),
  sentiment: z
    .enum([
      'VERY_POSITIVE',
      'POSITIVE',
      'NEUTRAL',
      'NEGATIVE',
      'FRUSTRATED',
      'UNDETERMINED',
    ])
    .describe('The detected sentiment tone of the customer'),
  priority: z
    .enum(['LOW', 'MEDIUM', 'HIGH', 'UNDETERMINED'])
    .describe('Recommended urgency priority for product triage'),
  productArea: z
    .string()
    .nullable()
    .describe(
      'Specific product subsystem or module affected (e.g. Authentication, Billing, Dashboard)'
    ),
  keyInsights: z
    .array(
      z.object({
        insight: z.string().describe('Key insight or actionable observation'),
        type: z
          .string()
          .describe(
            'Category of insight e.g. Business Impact, Tech Requirement, Churn Risk, UX Friction'
          ),
      })
    )
    .describe('List of critical takeaway insights'),
  featureRequests: z
    .array(
      z.object({
        description: z
          .string()
          .describe('Clear description of the requested capability'),
        reason: z
          .string()
          .nullable()
          .describe('Business or user rationale behind the request'),
        customerImpact: z
          .string()
          .nullable()
          .describe('Expected user or operational benefit if implemented'),
        priority: z
          .enum(['LOW', 'MEDIUM', 'HIGH'])
          .describe('Priority level for this feature'),
      })
    )
    .describe(
      'Explicit feature requests extracted. MUST be an empty array if no feature request is present.'
    ),
  risks: z
    .array(z.string())
    .describe('Identified churn, technical, security, or compliance risks'),
  recommendedActions: z
    .array(z.string())
    .describe(
      'Concrete next step recommendations for product or engineering teams'
    ),
});

export type AIAnalysisOutput = z.infer<typeof AIAnalysisSchema>;
