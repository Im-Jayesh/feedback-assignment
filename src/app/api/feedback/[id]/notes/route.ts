import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { withErrorHandler, AppError } from '@/lib/api/error-handler';

const createNoteSchema = z.object({
  content: z.string().min(1, 'Note content cannot be empty'),
});

export const GET = withErrorHandler(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
    }

    const { id } = await params;

    const notes = await prisma.internalNote.findMany({
      where: { feedbackId: id },
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({ data: notes });
  }
);

export const POST = withErrorHandler(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
    }

    const { id } = await params;
    const body = await req.json();
    const { content } = createNoteSchema.parse(body);

    const feedback = await prisma.feedback.findUnique({ where: { id } });
    if (!feedback) {
      throw new AppError('Feedback not found', 404, 'NOT_FOUND');
    }

    const note = await prisma.internalNote.create({
      data: {
        feedbackId: id,
        content,
        createdById: user.id,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        data: note,
        message: 'Internal note added successfully',
      },
      { status: 201 }
    );
  }
);
