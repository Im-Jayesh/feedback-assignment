import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { withErrorHandler, AppError } from '@/lib/api/error-handler';
import {
  FeedbackCategory,
  Sentiment,
  FeedbackSource,
  Priority,
  ActionStatus,
} from '@prisma/client';

export const GET = withErrorHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
  }
  const [
    totalFeedbacks,
    categoryGroups,
    sentimentGroups,
    sourceGroups,
    featureRequests,
    highPriorityFeedbacks,
    openActions,
    allAnalyses,
  ] = await Promise.all([
    prisma.feedback.count(),

    prisma.feedback.groupBy({
      by: ['category'],
      _count: { id: true },
    }),

    prisma.aIAnalysis.groupBy({
      by: ['sentiment'],
      where: { sentiment: { not: null } },
      _count: { id: true },
    }),

    prisma.feedback.groupBy({
      by: ['source'],
      _count: { id: true },
    }),

    prisma.featureRequest.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        feedback: {
          select: {
            id: true,
            title: true,
            customerName: true,
          },
        },
      },
    }),

    prisma.feedback.findMany({
      where: {
        analysis: {
          priority: Priority.HIGH,
        },
      },
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: {
        analysis: true,
      },
    }),

    prisma.actionItem.findMany({
      where: {
        status: {
          in: [
            ActionStatus.OPEN,
            ActionStatus.IN_PROGRESS,
            ActionStatus.BLOCKED,
          ],
        },
      },
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: {
        feedback: {
          select: { id: true, title: true },
        },
      },
    }),

    prisma.aIAnalysis.findMany({
      where: {
        status: 'COMPLETED',
      },
      select: {
        risks: true,
        recommendedActions: true,
        productArea: true,
      },
    }),
  ]);

  // Aggregate Category Breakdown
  const byCategory = Object.values(FeedbackCategory).map((cat) => {
    const found = categoryGroups.find((g) => g.category === cat);
    const count = found?._count.id || 0;
    return {
      category: cat,
      count,
      percentage:
        totalFeedbacks > 0 ? Math.round((count / totalFeedbacks) * 100) : 0,
    };
  });

  // Aggregate Sentiment Breakdown
  const totalAnalyzed = sentimentGroups.reduce(
    (acc, curr) => acc + curr._count.id,
    0
  );
  const bySentiment = Object.values(Sentiment).map((sent) => {
    const found = sentimentGroups.find((g) => g.sentiment === sent);
    const count = found?._count.id || 0;
    return {
      sentiment: sent,
      count,
      percentage:
        totalAnalyzed > 0 ? Math.round((count / totalAnalyzed) * 100) : 0,
    };
  });

  // Aggregate Source Breakdown
  const bySource = Object.values(FeedbackSource).map((src) => {
    const found = sourceGroups.find((g) => g.source === src);
    const count = found?._count.id || 0;
    return {
      source: src,
      count,
      percentage:
        totalFeedbacks > 0 ? Math.round((count / totalFeedbacks) * 100) : 0,
    };
  });

  // Extract top risks & issues
  const riskList: string[] = [];
  allAnalyses.forEach((a) => {
    if (a.risks) {
      try {
        const parsed = JSON.parse(a.risks);
        if (Array.isArray(parsed)) {
          parsed.forEach((r: string) => {
            if (r && !riskList.includes(r)) riskList.push(r);
          });
        }
      } catch {}
    }
  });

  return NextResponse.json({
    data: {
      byCategory,
      bySentiment,
      bySource,
      topRisks: riskList.slice(0, 8),
      topFeatureRequests: featureRequests,
      highPriorityFeedbacks,
      openActions,
    },
  });
});
