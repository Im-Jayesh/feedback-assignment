import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { withErrorHandler, AppError } from '@/lib/api/error-handler';
import { ActionStatus, Priority } from '@prisma/client';

const createActionSchema = z.object({
  feedbackId: z.string().min(1, 'Feedback ID is required'),
  description: z.string().min(3, 'Description is required'),
  owner: z.string().optional().default('Unassigned'),
  dueDate: z
    .string()
    .or(z.date())
    .nullable()
    .optional()
    .transform((val) => (val ? new Date(val) : null)),
  priority: z.nativeEnum(Priority).optional().default(Priority.MEDIUM),
  status: z.nativeEnum(ActionStatus).optional().default(ActionStatus.OPEN),
});

export const GET = withErrorHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const { searchParams } = new URL(req.url);
  const feedbackId = searchParams.get('feedbackId');
  const status = searchParams.get('status') as ActionStatus | null;
  const priority = searchParams.get('priority') as Priority | null;
  const owner = searchParams.get('owner');
  const q = searchParams.get('q');

  const where: any = {};

  if (feedbackId) where.feedbackId = feedbackId;
  if (status && Object.values(ActionStatus).includes(status))
    where.status = status;
  if (priority && Object.values(Priority).includes(priority))
    where.priority = priority;
  if (owner) where.owner = { contains: owner, mode: 'insensitive' };
  if (q) {
    where.OR = [
      { description: { contains: q, mode: 'insensitive' } },
      { owner: { contains: q, mode: 'insensitive' } },
      { feedback: { title: { contains: q, mode: 'insensitive' } } },
    ];
  }

  const actions = await prisma.actionItem.findMany({
    where,
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    include: {
      feedback: {
        select: {
          id: true,
          title: true,
          category: true,
          customerName: true,
        },
      },
    },
  });

  return NextResponse.json({
    data: actions,
  });
});

export const POST = withErrorHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
  }

  const body = await req.json();
  const validated = createActionSchema.parse(body);

  const feedback = await prisma.feedback.findUnique({
    where: { id: validated.feedbackId },
  });

  if (!feedback) {
    throw new AppError(
      'Associated feedback not found',
      404,
      'FEEDBACK_NOT_FOUND'
    );
  }

  const action = await prisma.actionItem.create({
    data: validated,
    include: {
      feedback: {
        select: {
          id: true,
          title: true,
          category: true,
        },
      },
    },
  });

  return NextResponse.json(
    {
      data: action,
      message: 'Action item created successfully',
    },
    { status: 201 }
  );
});
