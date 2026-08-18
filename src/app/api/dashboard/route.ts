import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { withErrorHandler, AppError } from '@/lib/api/error-handler';
import {
  FeedbackStatus,
  Sentiment,
  Priority,
  ActionStatus,
  FeedbackCategory,
} from '@prisma/client';

export const GET = withErrorHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
  }
  const [
    totalFeedback,
    positiveCount,
    negativeCount,
    highPriorityCount,
    openActionsCount,
    completedActionsCount,
    unresolvedCount,
    recentFeedback,
    allCategories,
  ] = await Promise.all([
    // Total Feedback
    prisma.feedback.count(),

    // Positive Feedback (VERY_POSITIVE or POSITIVE)
    prisma.aIAnalysis.count({
      where: {
        sentiment: {
          in: [Sentiment.VERY_POSITIVE, Sentiment.POSITIVE],
        },
      },
    }),

    // Negative / Frustrated Feedback
    prisma.aIAnalysis.count({
      where: {
        sentiment: {
          in: [Sentiment.NEGATIVE, Sentiment.FRUSTRATED],
        },
      },
    }),

    // High Priority
    prisma.aIAnalysis.count({
      where: {
        priority: Priority.HIGH,
      },
    }),

    // Open Actions
    prisma.actionItem.count({
      where: {
        status: {
          in: [
            ActionStatus.OPEN,
            ActionStatus.IN_PROGRESS,
            ActionStatus.BLOCKED,
          ],
        },
      },
    }),

    // Completed Actions
    prisma.actionItem.count({
      where: {
        status: ActionStatus.COMPLETED,
      },
    }),

    // Unresolved Feedbacks
    prisma.feedback.count({
      where: {
        status: {
          in: [
            FeedbackStatus.NEW,
            FeedbackStatus.IN_REVIEW,
            FeedbackStatus.IN_PROGRESS,
          ],
        },
      },
    }),

    // Recent 5 Feedbacks
    prisma.feedback.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true },
        },
        analysis: {
          select: {
            summary: true,
            sentiment: true,
            priority: true,
            feedbackType: true,
            productArea: true,
          },
        },
        _count: {
          select: {
            actions: true,
            notes: true,
          },
        },
      },
    }),

    // Category group counts
    prisma.feedback.groupBy({
      by: ['category'],
      _count: {
        id: true,
      },
    }),
  ]);

  const categoryBreakdown = Object.values(FeedbackCategory).map((cat) => {
    const found = allCategories.find((c) => c.category === cat);
    return {
      category: cat,
      count: found?._count.id || 0,
      percentage:
        totalFeedback > 0
          ? Math.round(((found?._count.id || 0) / totalFeedback) * 100)
          : 0,
    };
  });

  return NextResponse.json({
    data: {
      metrics: {
        totalFeedback,
        positiveFeedback: positiveCount,
        negativeFeedback: negativeCount,
        highPriorityFeedback: highPriorityCount,
        openActions: openActionsCount,
        completedActions: completedActionsCount,
        unresolvedFeedback: unresolvedCount,
      },
      recentFeedback,
      categoryBreakdown,
    },
  });
});
