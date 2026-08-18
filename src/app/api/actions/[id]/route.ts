import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { withErrorHandler, AppError } from '@/lib/api/error-handler';
import { ActionStatus, Priority } from '@prisma/client';

const updateActionSchema = z.object({
  description: z.string().min(3).optional(),
  owner: z.string().optional(),
  dueDate: z
    .string()
    .or(z.date())
    .nullable()
    .optional()
    .transform((val) => (val ? new Date(val) : null)),
  priority: z.nativeEnum(Priority).optional(),
  status: z.nativeEnum(ActionStatus).optional(),
});

export const PUT = withErrorHandler(
  async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      throw new AppError('Unauthorized', 401, 'UNAUTHORIZED');
    }

    const { id } = await params;
    const body = await req.json();
    const validated = updateActionSchema.parse(body);

    const existing = await prisma.actionItem.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Action item not found', 404, 'NOT_FOUND');
    }

    const updated = await prisma.actionItem.update({
      where: { id },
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

    return NextResponse.json({
      data: updated,
      message: 'Action item updated successfully',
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

    const existing = await prisma.actionItem.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Action item not found', 404, 'NOT_FOUND');
    }

    await prisma.actionItem.delete({ where: { id } });

    return NextResponse.json({
      data: { success: true },
      message: 'Action item deleted successfully',
    });
  }
);
