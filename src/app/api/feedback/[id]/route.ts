import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { withErrorHandler, AppError } from '@/lib/api/error-handler';
import {
  FeedbackSource,
  FeedbackCategory,
  FeedbackStatus,
} from '@prisma/client';

const updateFeedbackSchema = z.object({
  title: z.string().min(3).optional(),
  customerName: z.string().min(2).optional(),
  customerEmail: z.string().email().optional(),
  feedbackDate: z
    .string()
    .or(z.date())
    .transform((val) => new Date(val))
    .optional(),
  source: z.nativeEnum(FeedbackSource).optional(),
  category: z.nativeEnum(FeedbackCategory).optional(),
  status: z.nativeEnum(FeedbackStatus).optional(),
  content: z.string().min(10).optional(),
});

export const GET = withErrorHandler(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
    }

    const { id } = await params;

    const feedback = await prisma.feedback.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true },
        },
        analysis: true,
        featureRequests: {
          orderBy: { createdAt: 'desc' },
        },
        actions: {
          orderBy: { createdAt: 'desc' },
        },
        notes: {
          orderBy: { createdAt: 'desc' },
          include: {
            createdBy: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
    });

    if (!feedback) {
      throw new AppError('Feedback not found', 404, 'NOT_FOUND');
    }

    return NextResponse.json({
      data: feedback,
    });
  }
);

export const PUT = withErrorHandler(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
    }

    const { id } = await params;
    const body = await req.json();
    const validated = updateFeedbackSchema.parse(body);

    const existing = await prisma.feedback.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Feedback not found', 404, 'NOT_FOUND');
    }

    const updated = await prisma.feedback.update({
      where: { id },
      data: validated,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true },
        },
        analysis: true,
      },
    });

    return NextResponse.json({
      data: updated,
      message: 'Feedback updated successfully',
    });
  }
);

export const DELETE = withErrorHandler(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
    }

    const { id } = await params;

    const existing = await prisma.feedback.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Feedback not found', 404, 'NOT_FOUND');
    }

    await prisma.feedback.delete({
      where: { id },
    });

    return NextResponse.json({
      data: { success: true },
      message: 'Feedback deleted successfully',
    });
  }
);
