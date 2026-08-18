import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { withErrorHandler, AppError } from '@/lib/api/error-handler';

const updateNoteSchema = z.object({
  content: z.string().min(1, 'Note content cannot be empty'),
});

export const PUT = withErrorHandler(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
    }

    const { id } = await params;
    const body = await req.json();
    const { content } = updateNoteSchema.parse(body);

    const existing = await prisma.internalNote.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Note not found', 404, 'NOT_FOUND');
    }

    const updated = await prisma.internalNote.update({
      where: { id },
      data: { content },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return NextResponse.json({
      data: updated,
      message: 'Note updated successfully',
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

    const existing = await prisma.internalNote.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Note not found', 404, 'NOT_FOUND');
    }

    await prisma.internalNote.delete({ where: { id } });

    return NextResponse.json({
      data: { success: true },
      message: 'Note deleted successfully',
    });
  }
);
