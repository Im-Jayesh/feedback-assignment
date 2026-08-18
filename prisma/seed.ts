import { PrismaClient, FeedbackSource, FeedbackCategory, FeedbackStatus, FeedbackType, Sentiment, Priority, AnalysisStatus, ActionStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database with initial data...');

  // 1. Create or upsert Admin User
  const passwordHash = await bcrypt.hash('admin123456', 12);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@notionfeedback.io' },
    update: {
      name: 'Alex Rivera',
      passwordHash,
    },
    create: {
      name: 'Alex Rivera',
      email: 'admin@notionfeedback.io',
      passwordHash,
    },
  });

  const secondaryUser = await prisma.user.upsert({
    where: { email: 'sarah.chen@techlead.dev' },
    update: {
      name: 'Sarah Chen',
      passwordHash,
    },
    create: {
      name: 'Sarah Chen',
      email: 'sarah.chen@techlead.dev',
      passwordHash,
    },
  });

  console.log(`Created admin user: ${adminUser.email}`);

  // 2. Clear existing feedbacks to avoid duplication on re-seed
  await prisma.internalNote.deleteMany();
  await prisma.actionItem.deleteMany();
  await prisma.featureRequest.deleteMany();
  await prisma.aIAnalysis.deleteMany();
  await prisma.feedback.deleteMany();

  // 3. Create rich realistic feedbacks
  const feedbackData = [
    {
      title: 'Okta SAML 2.0 & SCIM User Provisioning for Enterprise',
      customerName: 'Marcus Vance',
      customerEmail: 'm.vance@acme-corp.global',
      feedbackDate: new Date('2026-08-10T14:30:00Z'),
      source: FeedbackSource.SALES_TEAM,
      category: FeedbackCategory.FEATURE_REQUEST,
      status: FeedbackStatus.IN_PROGRESS,
      content:
        'We are blocked on deploying the platform across our 4,000 engineering seats because we strictly require Okta SAML 2.0 Single Sign-On and automated SCIM 2.0 user de-provisioning. Without centralized directory sync, our compliance officer cannot approve enterprise expansion.',
      createdById: adminUser.id,
      analysis: {
        status: AnalysisStatus.COMPLETED,
        summary:
          'Enterprise customer Acme Corp (4,000 seats) is blocked on contract expansion due to missing Okta SAML 2.0 SSO and automated SCIM 2.0 directory provisioning.',
        feedbackType: FeedbackType.FEATURE_REQUEST,
        sentiment: Sentiment.NEUTRAL,
        priority: Priority.HIGH,
        productArea: 'Authentication & Security',
        keyInsights: JSON.stringify([
          {
            insight: '4,000 seat enterprise rollout blocked on identity management compliance.',
            type: 'Revenue Opportunity',
          },
          {
            insight: 'SCIM 2.0 automated provisioning is required alongside SAML 2.0.',
            type: 'Technical Requirement',
          },
        ]),
        risks: JSON.stringify([
          'Deal stalled if enterprise SSO is not delivered before Q4 security audit.',
          'Competitors provide out-of-the-box Okta Workday directory connectors.',
        ]),
        recommendedActions: JSON.stringify([
          'Prioritize SAML 2.0 / SCIM protocol implementation on roadmap.',
          'Schedule technical sync with Acme Corp security architect.',
        ]),
        rawResponse: JSON.stringify({ note: 'Seeded AI analysis' }),
        analyzedAt: new Date('2026-08-10T14:35:00Z'),
      },
      featureRequests: [
        {
          description: 'SAML 2.0 Single Sign-On integration supporting Okta, Azure AD, and Google Workspace.',
          reason: 'Enterprise security compliance and centralized access management.',
          customerImpact: 'Enables 4,000+ enterprise users to sign in securely.',
          priority: Priority.HIGH,
          status: 'In Development',
        },
        {
          description: 'SCIM 2.0 Automated User Provisioning & Deprovisioning.',
          reason: 'Automate seat allocation directly from HR identity directory.',
          customerImpact: 'Prevents orphaned user accounts and simplifies IT admin operations.',
          priority: Priority.HIGH,
          status: 'Proposed',
        },
      ],
      actions: [
        {
          description: 'Draft technical spec for SAML 2.0 Auth flow & token exchange.',
          owner: 'Sarah Chen',
          dueDate: new Date('2026-08-25T17:00:00Z'),
          priority: Priority.HIGH,
          status: ActionStatus.IN_PROGRESS,
        },
        {
          description: 'Send security architecture review questionnaire to Acme Corp.',
          owner: 'Alex Rivera',
          dueDate: new Date('2026-08-22T17:00:00Z'),
          priority: Priority.MEDIUM,
          status: ActionStatus.COMPLETED,
        },
      ],
      notes: [
        {
          content: 'Discussed with Lead Architect — SAML 2.0 can be completed in Sprint 34.',
          createdById: adminUser.id,
        },
      ],
    },
    {
      title: 'Database Query Timeout & Latency Spike on Large Dashboard Views',
      customerName: 'Devon Takahashi',
      customerEmail: 'devon@hypercloud.systems',
      feedbackDate: new Date('2026-08-14T09:15:00Z'),
      source: FeedbackSource.CUSTOMER_SUPPORT,
      category: FeedbackCategory.PERFORMANCE,
      status: FeedbackStatus.NEW,
      content:
        'When viewing our project dashboard with more than 15,000 telemetry events, the entire page locks up with a 504 Gateway Timeout error. Initial page load latency averages 6.4 seconds before failing. This is severely disrupting our morning triage workflow.',
      createdById: adminUser.id,
      analysis: {
        status: AnalysisStatus.COMPLETED,
        summary:
          'High latency and 504 gateway timeouts occur when loading analytics dashboards with large dataset volumes (>15k events), blocking customer morning triage workflows.',
        feedbackType: FeedbackType.BUG_REPORT,
        sentiment: Sentiment.FRUSTRATED,
        priority: Priority.HIGH,
        productArea: 'Data Layer & Dashboard Analytics',
        keyInsights: JSON.stringify([
          {
            insight: 'Dashboard fails to load with 15k+ events due to un-indexed aggregations.',
            type: 'Performance Bottleneck',
          },
          {
            insight: 'Impacting high-frequency daily triage workflow for tier-1 account.',
            type: 'Customer Retention Risk',
          },
        ]),
        risks: JSON.stringify([
          'Potential churn if query timeout is not resolved before peak monthly reporting.',
          'Database compute utilization spiking during concurrent triage hours.',
        ]),
        recommendedActions: JSON.stringify([
          'Implement cursor pagination and server-side cache on aggregated metrics.',
          'Add compound database index on (tenantId, createdAt, status).',
        ]),
        rawResponse: JSON.stringify({ note: 'Seeded AI analysis' }),
        analyzedAt: new Date('2026-08-14T09:20:00Z'),
      },
      featureRequests: [
        {
          description: 'Server-side aggregation caching & infinite scroll cursor pagination.',
          reason: 'Prevent full table scans on large event feeds.',
          customerImpact: 'Reduces dashboard latency from 6.4s to <120ms.',
          priority: Priority.HIGH,
          status: 'Proposed',
        },
      ],
      actions: [
        {
          description: 'Profile slow queries and add composite indexes on Neon PostgreSQL.',
          owner: 'Sarah Chen',
          dueDate: new Date('2026-08-20T12:00:00Z'),
          priority: Priority.HIGH,
          status: ActionStatus.OPEN,
        },
      ],
      notes: [
        {
          content: 'Confirmed slow query log shows missing index on event timestamps.',
          createdById: secondaryUser.id,
        },
      ],
    },
    {
      title: 'Dark Mode UI Contrast Refinement for Notion-Style Minimalism',
      customerName: 'Elena Rostova',
      customerEmail: 'elena@designcraft.studio',
      feedbackDate: new Date('2026-08-15T11:00:00Z'),
      source: FeedbackSource.DIRECT_FEEDBACK,
      category: FeedbackCategory.USABILITY,
      status: FeedbackStatus.RESOLVED,
      content:
        'The dark mode contrast between the card borders and surface background in tables is slightly harsh. A subtle charcoal tone like #191919 with soft #2e2e2e dividers would look stunning and feel like Notion or Raycast.',
      createdById: adminUser.id,
      analysis: {
        status: AnalysisStatus.COMPLETED,
        summary:
          'Designer feedback requesting refined dark mode contrast ratios and subtle charcoal surfaces matching Notion and Raycast design aesthetics.',
        feedbackType: FeedbackType.SUGGESTION,
        sentiment: Sentiment.POSITIVE,
        priority: Priority.LOW,
        productArea: 'Design System & Theming',
        keyInsights: JSON.stringify([
          {
            insight: 'Subtle charcoal colors (#191919) enhance readability in dark environments.',
            type: 'Design Feedback',
          },
        ]),
        risks: JSON.stringify([]),
        recommendedActions: JSON.stringify([
          'Refine global CSS tokens for dark theme borders and backgrounds.',
        ]),
        rawResponse: JSON.stringify({ note: 'Seeded AI analysis' }),
        analyzedAt: new Date('2026-08-15T11:05:00Z'),
      },
      featureRequests: [],
      actions: [
        {
          description: 'Update Notion dark palette CSS variables in global stylesheet.',
          owner: 'Alex Rivera',
          dueDate: new Date('2026-08-18T18:00:00Z'),
          priority: Priority.LOW,
          status: ActionStatus.COMPLETED,
        },
      ],
      notes: [],
    },
    {
      title: 'Automated CSV & JSON Export for Executive Stakeholder Reporting',
      customerName: 'Liam Gallagher',
      customerEmail: 'liam@fintechsolutions.io',
      feedbackDate: new Date('2026-08-16T16:45:00Z'),
      source: FeedbackSource.SURVEY,
      category: FeedbackCategory.PRODUCT_EXPERIENCE,
      status: FeedbackStatus.NEW,
      content:
        'We need an easy way to export filtered feedback reports with sentiment breakdowns into CSV or JSON so we can present quarterly trends to our VP of Product.',
      createdById: adminUser.id,
      analysis: {
        status: AnalysisStatus.COMPLETED,
        summary:
          'Product team requires 1-click CSV and JSON export of filtered feedback records and sentiment scores for executive reporting.',
        feedbackType: FeedbackType.FEATURE_REQUEST,
        sentiment: Sentiment.POSITIVE,
        priority: Priority.MEDIUM,
        productArea: 'Data Export & Reporting',
        keyInsights: JSON.stringify([
          {
            insight: 'Product managers require automated report exports for quarterly reviews.',
            type: 'Feature Demand',
          },
        ]),
        risks: JSON.stringify([]),
        recommendedActions: JSON.stringify([
          'Add CSV download utility on Central Feedback Tracker table.',
        ]),
        rawResponse: JSON.stringify({ note: 'Seeded AI analysis' }),
        analyzedAt: new Date('2026-08-16T16:50:00Z'),
      },
      featureRequests: [
        {
          description: 'Export filtered feedback datasets as CSV & JSON formatted spreadsheets.',
          reason: 'Executive presentations and offline analysis in Excel/BI tools.',
          customerImpact: 'Saves 2 hours per week for product managers preparing status reports.',
          priority: Priority.MEDIUM,
          status: 'Proposed',
        },
      ],
      actions: [],
      notes: [],
    },
    {
      title: 'Incorrect Billing Currency Conversion on International Invoices',
      customerName: 'Aria Schneider',
      customerEmail: 'billing@berlintech.de',
      feedbackDate: new Date('2026-08-17T08:30:00Z'),
      source: FeedbackSource.CUSTOMER_SUPPORT,
      category: FeedbackCategory.BILLING,
      status: FeedbackStatus.IN_REVIEW,
      content:
        'Our latest invoice for August showed Euro prices but charged USD on our European credit card without applying the correct VAT rate. Please fix the tax exemption handling.',
      createdById: adminUser.id,
      analysis: {
        status: AnalysisStatus.COMPLETED,
        summary:
          'European customer experienced incorrect currency charge (USD instead of EUR) and missing EU VAT tax exemption on invoice.',
        feedbackType: FeedbackType.COMPLAINT,
        sentiment: Sentiment.NEGATIVE,
        priority: Priority.HIGH,
        productArea: 'Billing & Invoicing',
        keyInsights: JSON.stringify([
          {
            insight: 'EU VAT tax reverse charge not applying properly to European credit card accounts.',
            type: 'Compliance & Billing Issue',
          },
        ]),
        risks: JSON.stringify([
          'Potential European regulatory non-compliance on digital VAT invoicing.',
        ]),
        recommendedActions: JSON.stringify([
          'Audit Stripe tax exemption configuration for international accounts.',
          'Issue corrected credit note to customer.',
        ]),
        rawResponse: JSON.stringify({ note: 'Seeded AI analysis' }),
        analyzedAt: new Date('2026-08-17T08:35:00Z'),
      },
      featureRequests: [],
      actions: [
        {
          description: 'Check Stripe EU VAT webhook and issue refund credit.',
          owner: 'Unassigned',
          dueDate: new Date('2026-08-19T18:00:00Z'),
          priority: Priority.HIGH,
          status: ActionStatus.OPEN,
        },
      ],
      notes: [],
    },
    {
      title: 'Fantastic AI Key Insights feature — saves hours of triage time!',
      customerName: 'Priya Patel',
      customerEmail: 'priya@cloudscale.ai',
      feedbackDate: new Date('2026-08-18T06:10:00Z'),
      source: FeedbackSource.PRODUCT_REVIEW,
      category: FeedbackCategory.PRODUCT_EXPERIENCE,
      status: FeedbackStatus.CLOSED,
      content:
        'Just wanted to share that the automatic AI key insights and risk extraction has revolutionized our product triage. Our team reviews customer feedback 5x faster than before. Great work!',
      createdById: adminUser.id,
      analysis: {
        status: AnalysisStatus.COMPLETED,
        summary:
          'Customer praise regarding the AI Key Insights and risk extraction feature accelerating product triage speed by 5x.',
        feedbackType: FeedbackType.POSITIVE_FEEDBACK,
        sentiment: Sentiment.VERY_POSITIVE,
        priority: Priority.LOW,
        productArea: 'AI Intelligence Suite',
        keyInsights: JSON.stringify([
          {
            insight: 'AI automated summary and insight extraction yields 5x speedup in triage workflow.',
            type: 'Value Validation',
          },
        ]),
        risks: JSON.stringify([]),
        recommendedActions: JSON.stringify([
          'Collect testimonial for product marketing and customer case study.',
        ]),
        rawResponse: JSON.stringify({ note: 'Seeded AI analysis' }),
        analyzedAt: new Date('2026-08-18T06:15:00Z'),
      },
      featureRequests: [],
      actions: [],
      notes: [],
    },
  ];

  for (const item of feedbackData) {
    const { analysis, featureRequests, actions, notes, ...fbFields } = item;

    const createdFb = await prisma.feedback.create({
      data: {
        ...fbFields,
        analysis: analysis
          ? {
              create: analysis,
            }
          : undefined,
        featureRequests: {
          create: featureRequests,
        },
        actions: {
          create: actions,
        },
        notes: {
          create: notes,
        },
      },
    });

    console.log(`Created feedback: ${createdFb.title} (ID: ${createdFb.id})`);
  }

  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during database seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
