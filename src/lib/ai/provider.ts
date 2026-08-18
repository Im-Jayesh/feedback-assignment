import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { AIAnalysisSchema, AIAnalysisOutput } from './schema';
import { SYSTEM_PROMPT } from './prompt';

export interface AIProvider {
  analyze(content: string): Promise<AIAnalysisOutput>;
}

export class GeminiLangChainProvider implements AIProvider {
  private model: any;
  private fallbackProvider: MockAIProvider;

  constructor() {
    const apiKey =
      process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';

    // Initialize ChatGoogleGenerativeAI with structured output and generous token limit
    const rawModel = new ChatGoogleGenerativeAI({
      apiKey,
      model: 'gemini-2.5-flash',
      temperature: 0,
      maxOutputTokens: 8192,
    });

    this.model = rawModel.withStructuredOutput(AIAnalysisSchema);
    this.fallbackProvider = new MockAIProvider();
  }

  async analyze(content: string): Promise<AIAnalysisOutput> {
    try {
      const response = await this.model.invoke([
        new SystemMessage(SYSTEM_PROMPT),
        new HumanMessage(
          `Please analyze the following customer feedback submission:\n\n"""\n${content}\n"""`
        ),
      ]);

      return response as AIAnalysisOutput;
    } catch (err: any) {
      console.warn(
        '[GEMINI_INFERENCE_WARNING] Gemini structured output parsing encountered an issue, activating fallback:',
        err?.message
      );
      return this.fallbackProvider.analyze(content);
    }
  }
}

export class MockAIProvider implements AIProvider {
  async analyze(content: string): Promise<AIAnalysisOutput> {
    // Deterministic keyword-based heuristics for realistic, dynamic mock analysis
    const lower = content.toLowerCase();

    // Determine category & feedbackType
    let category: AIAnalysisOutput['category'] = 'OTHER';
    let feedbackType: AIAnalysisOutput['feedbackType'] = 'GENERAL_FEEDBACK';
    let sentiment: AIAnalysisOutput['sentiment'] = 'NEUTRAL';
    let priority: AIAnalysisOutput['priority'] = 'MEDIUM';
    let productArea: string | null = 'Core Platform';

    const isAmbiguous =
      lower.trim().length <= 25 ||
      lower.includes('fine i guess') ||
      lower.includes('not sure') ||
      lower.includes('dunno') ||
      lower.includes('whatever') ||
      lower.includes('maybe');

    if (
      isAmbiguous &&
      !lower.includes('bug') &&
      !lower.includes('error') &&
      !lower.includes('crash') &&
      !lower.includes('add') &&
      !lower.includes('feature') &&
      !lower.includes('love') &&
      !lower.includes('great')
    ) {
      category = 'OTHER';
      feedbackType = 'UNDETERMINED';
      sentiment = 'UNDETERMINED';
      priority = 'UNDETERMINED';
      productArea = 'Unspecified';
    } else if (
      lower.includes('bug') ||
      lower.includes('error') ||
      lower.includes('crash') ||
      lower.includes('broken') ||
      lower.includes('timeout') ||
      lower.includes('504') ||
      lower.includes('failed')
    ) {
      category =
        lower.includes('timeout') ||
        lower.includes('latency') ||
        lower.includes('slow')
          ? 'PERFORMANCE'
          : 'BUG';
      feedbackType = 'BUG_REPORT';
      sentiment =
        lower.includes('severe') ||
        lower.includes('block') ||
        lower.includes('frustrated')
          ? 'FRUSTRATED'
          : 'NEGATIVE';
      priority = 'HIGH';
      productArea = lower.includes('dashboard')
        ? 'Dashboard Analytics'
        : 'Core Engine';
    } else if (
      lower.includes('request') ||
      lower.includes('add') ||
      lower.includes('feature') ||
      lower.includes('support') ||
      lower.includes('export') ||
      lower.includes('sso') ||
      lower.includes('saml') ||
      lower.includes('integrate')
    ) {
      category = 'FEATURE_REQUEST';
      feedbackType = 'FEATURE_REQUEST';
      sentiment = 'POSITIVE';
      priority =
        lower.includes('enterprise') || lower.includes('blocked')
          ? 'HIGH'
          : 'MEDIUM';
      productArea =
        lower.includes('sso') ||
        lower.includes('saml') ||
        lower.includes('auth')
          ? 'Authentication & Security'
          : lower.includes('export')
            ? 'Data Export & Reporting'
            : 'Feature Extensions';
    } else if (
      lower.includes('love') ||
      lower.includes('great') ||
      lower.includes('amazing') ||
      lower.includes('faster') ||
      lower.includes('fantastic')
    ) {
      category = 'PRODUCT_EXPERIENCE';
      feedbackType = 'POSITIVE_FEEDBACK';
      sentiment = 'VERY_POSITIVE';
      priority = 'LOW';
      productArea = 'User Experience';
    } else if (
      lower.includes('invoice') ||
      lower.includes('charge') ||
      lower.includes('billing') ||
      lower.includes('price') ||
      lower.includes('vat') ||
      lower.includes('tax')
    ) {
      category = 'BILLING';
      feedbackType = 'COMPLAINT';
      sentiment = 'NEGATIVE';
      priority = 'HIGH';
      productArea = 'Billing & Payments';
    } else if (
      lower.includes('ui') ||
      lower.includes('contrast') ||
      lower.includes('dark mode') ||
      lower.includes('theme') ||
      lower.includes('design')
    ) {
      category = 'USABILITY';
      feedbackType = 'SUGGESTION';
      sentiment = 'POSITIVE';
      priority = 'LOW';
      productArea = 'Design System';
    }

    // Key insights extraction
    const keyInsights = [
      {
        insight: `Customer submitted feedback relating to ${productArea.toLowerCase()} workflows.`,
        type: 'General Observation',
      },
    ];

    if (sentiment === 'FRUSTRATED' || sentiment === 'NEGATIVE') {
      keyInsights.push({
        insight:
          'Immediate resolution recommended to mitigate customer dissatisfaction and churn risk.',
        type: 'Retention Risk',
      });
    } else if (feedbackType === 'FEATURE_REQUEST') {
      keyInsights.push({
        insight:
          'Capability requested could unlock wider operational adoption.',
        type: 'Adoption Driver',
      });
    }

    // Feature request extraction (guardrail: empty if bug/positive without feature mention)
    const featureRequests =
      feedbackType === 'FEATURE_REQUEST'
        ? [
            {
              description: `Implement requested ${productArea} enhancement.`,
              reason: 'Customer reported workflow need in submitted feedback.',
              customerImpact:
                'Improves user efficiency and fulfills requested platform capability.',
              priority: (priority === 'HIGH' ? 'HIGH' : 'MEDIUM') as
                | 'LOW'
                | 'MEDIUM'
                | 'HIGH',
            },
          ]
        : [];

    const risks =
      sentiment === 'FRUSTRATED' ||
      sentiment === 'NEGATIVE' ||
      priority === 'HIGH'
        ? [
            'Workflow disruption may escalate customer dissatisfaction if unaddressed.',
          ]
        : [];

    const recommendedActions = [
      `Review feedback in ${productArea} triage review.`,
      `Follow up with customer to confirm resolution timeline.`,
    ];

    const snippet =
      content.length > 120 ? content.slice(0, 117) + '...' : content;

    return {
      summary: `Customer feedback regarding ${productArea.toLowerCase()}: "${snippet}".`,
      category,
      feedbackType,
      sentiment,
      priority,
      productArea,
      keyInsights,
      featureRequests,
      risks,
      recommendedActions,
    };
  }
}

export function getAIProvider(): AIProvider {
  const providerType = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';

  if (providerType === 'mock' || !apiKey) {
    return new MockAIProvider();
  }

  try {
    return new GeminiLangChainProvider();
  } catch (err) {
    console.warn(
      '[AI_PROVIDER] Failed to initialize Gemini provider, falling back to Mock provider:',
      err
    );
    return new MockAIProvider();
  }
}
