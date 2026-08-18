import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getAIProvider } from '@/lib/ai/provider';
import { withErrorHandler, AppError } from '@/lib/api/error-handler';
import { AnalysisStatus, Priority } from '@prisma/client';

export const POST = withErrorHandler(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
    }

    const { id } = await params;

    const feedback = await prisma.feedback.findUnique({
      where: { id },
    });

    if (!feedback) {
      throw new AppError('Feedback not found', 404, 'NOT_FOUND');
    }

    // 1. Mark Analysis as PROCESSING (idempotent upsert)
    await prisma.aIAnalysis.upsert({
      where: { feedbackId: id },
      update: {
        status: AnalysisStatus.PROCESSING,
        errorMessage: null,
      },
      create: {
        feedbackId: id,
        status: AnalysisStatus.PROCESSING,
      },
    });

    const provider = getAIProvider();

    try {
      // 2. Execute analysis with 25s timeout promise race
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(
          () =>
            reject(new Error('AI analysis request timed out after 25 seconds')),
          25000
        )
      );

      const analysisResult = await Promise.race([
        provider.analyze(feedback.content),
        timeoutPromise,
      ]);

      // 3. Persist successful results in Neon PostgreSQL transaction
      const savedAnalysis = await prisma.$transaction(async (tx) => {
        const analysis = await tx.aIAnalysis.update({
          where: { feedbackId: id },
          data: {
            status: AnalysisStatus.COMPLETED,
            summary: analysisResult.summary,
            category: analysisResult.category,
            feedbackType: analysisResult.feedbackType,
            sentiment: analysisResult.sentiment,
            priority: analysisResult.priority,
            productArea: analysisResult.productArea,
            keyInsights: JSON.stringify(analysisResult.keyInsights),
            risks: JSON.stringify(analysisResult.risks),
            recommendedActions: JSON.stringify(
              analysisResult.recommendedActions
            ),
            rawResponse: JSON.stringify(analysisResult),
            errorMessage: null,
            analyzedAt: new Date(),
          },
        });

        // Clear existing generated feature requests and insert fresh ones
        await tx.featureRequest.deleteMany({
          where: { feedbackId: id },
        });

        if (
          analysisResult.featureRequests &&
          analysisResult.featureRequests.length > 0
        ) {
          await tx.featureRequest.createMany({
            data: analysisResult.featureRequests.map((fr) => ({
              feedbackId: id,
              description: fr.description,
              reason: fr.reason || null,
              customerImpact: fr.customerImpact || null,
              priority: (fr.priority as Priority) || Priority.MEDIUM,
              status: 'Proposed',
            })),
          });
        }

        return analysis;
      });

      const updatedFeatureRequests = await prisma.featureRequest.findMany({
        where: { feedbackId: id },
      });

      return NextResponse.json({
        data: {
          analysis: savedAnalysis,
          featureRequests: updatedFeatureRequests,
        },
        message: 'AI Analysis completed successfully',
      });
    } catch (analysisErr: any) {
      console.error('[AI_ANALYZE_ERROR]', analysisErr);

      // Record FAILED state so user sees error and retry button
      const failureMessage =
        analysisErr.message || 'AI analysis failed during inference or parsing';

      await prisma.aIAnalysis.update({
        where: { feedbackId: id },
        data: {
          status: AnalysisStatus.FAILED,
          errorMessage: failureMessage,
        },
      });

      return NextResponse.json(
        {
          error: {
            message: failureMessage,
            code: 'AI_ANALYSIS_FAILED',
          },
        },
        { status: 502 }
      );
    }
  }
);
