import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { withErrorHandler, AppError } from '@/lib/api/error-handler';
import {
  FeedbackSource,
  FeedbackCategory,
  FeedbackStatus,
  Sentiment,
  Priority,
} from '@prisma/client';

const createFeedbackSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  customerName: z.string().min(2, 'Customer name is required'),
  customerEmail: z.string().email('Invalid customer email address'),
  feedbackDate: z
    .string()
    .or(z.date())
    .transform((val) => new Date(val)),
  source: z.nativeEnum(FeedbackSource),
  category: z.nativeEnum(FeedbackCategory),
  content: z
    .string()
    .min(10, 'Feedback content must be at least 10 characters'),
  status: z.nativeEnum(FeedbackStatus).optional().default(FeedbackStatus.NEW),
});

export const GET = withErrorHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') || searchParams.get('search') || '';
  const category = searchParams.get('category') as FeedbackCategory | null;
  const status = searchParams.get('status') as FeedbackStatus | null;
  const source = searchParams.get('source') as FeedbackSource | null;
  const sentiment = searchParams.get('sentiment') as Sentiment | null;
  const priority = searchParams.get('priority') as Priority | null;
  const sortBy = searchParams.get('sortBy') || 'createdAt';
  const sortOrder = (searchParams.get('sortOrder') || 'desc') as 'asc' | 'desc';
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
  const limit = Math.max(
    1,
    Math.min(100, parseInt(searchParams.get('limit') || '10', 10))
  );
  const skip = (page - 1) * limit;

  // Build Prisma where query
  const where: any = {};

  if (q) {
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { customerName: { contains: q, mode: 'insensitive' } },
      { customerEmail: { contains: q, mode: 'insensitive' } },
      { content: { contains: q, mode: 'insensitive' } },
    ];
  }

  if (category && Object.values(FeedbackCategory).includes(category)) {
    where.category = category;
  }

  if (status && Object.values(FeedbackStatus).includes(status)) {
    where.status = status;
  }

  if (source && Object.values(FeedbackSource).includes(source)) {
    where.source = source;
  }

  if (sentiment && Object.values(Sentiment).includes(sentiment)) {
    where.analysis = {
      ...(where.analysis || {}),
      sentiment: sentiment,
    };
  }

  if (priority && Object.values(Priority).includes(priority)) {
    where.analysis = {
      ...(where.analysis || {}),
      priority: priority,
    };
  }

  // Execute count and list queries in parallel
  const [total, feedbacks] = await Promise.all([
    prisma.feedback.count({ where }),
    prisma.feedback.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true },
        },
        analysis: {
          select: {
            id: true,
            status: true,
            summary: true,
            category: true,
            sentiment: true,
            priority: true,
            feedbackType: true,
            productArea: true,
            analyzedAt: true,
          },
        },
        _count: {
          select: {
            actions: true,
            notes: true,
            featureRequests: true,
          },
        },
      },
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return NextResponse.json({
    data: feedbacks,
    meta: {
      total,
      page,
      limit,
      totalPages,
    },
  });
});

export const POST = withErrorHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    throw new AppError(
      'Authentication required to submit feedback',
      401,
      'UNAUTHORIZED'
    );
  }

  const contentType = req.headers.get('content-type') || '';
  let payload: any = {};

  if (contentType.includes('multipart/form-data')) {
    const formData = await req.formData();
    payload.title = formData.get('title')?.toString();
    payload.customerName = formData.get('customerName')?.toString();
    payload.customerEmail = formData.get('customerEmail')?.toString();
    payload.feedbackDate = formData.get('feedbackDate')?.toString();
    payload.source = formData.get('source')?.toString();
    payload.category = formData.get('category')?.toString();
    payload.status = formData.get('status')?.toString() || FeedbackStatus.NEW;

    // Check for uploaded file
    const file = formData.get('file') as File | null;
    if (file && file.size > 0) {
      if (file.size > 1024 * 1024) {
        throw new AppError(
          'File size exceeds 1MB limit',
          422,
          'FILE_TOO_LARGE'
        );
      }

      const fileName = file.name.toLowerCase();
      if (!fileName.endsWith('.txt') && !fileName.endsWith('.md')) {
        throw new AppError(
          'Only .txt and .md files are supported',
          422,
          'INVALID_FILE_TYPE'
        );
      }

      const fileText = await file.text();
      payload.content = fileText.trim();
    } else {
      payload.content = formData.get('content')?.toString();
    }
  } else {
    payload = await req.json();
  }

  const validated = createFeedbackSchema.parse(payload);

  const newFeedback = await prisma.feedback.create({
    data: {
      ...validated,
      createdById: user.id,
    },
    include: {
      createdBy: {
        select: { id: true, name: true, email: true },
      },
      analysis: true,
      _count: {
        select: {
          actions: true,
          notes: true,
          featureRequests: true,
        },
      },
    },
  });

  return NextResponse.json(
    {
      data: newFeedback,
      message: 'Feedback submitted successfully',
    },
    { status: 201 }
  );
});
