import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(
    message: string,
    public statusCode = 400,
    public code: string = 'BAD_REQUEST'
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function withErrorHandler(
  handler: (req: NextRequest, ctx: any) => Promise<Response>
) {
  return async (req: NextRequest, ctx: any) => {
    try {
      return await handler(req, ctx);
    } catch (err: any) {
      if (err instanceof ZodError) {
        return NextResponse.json(
          {
            error: {
              message: 'Validation failed',
              code: 'VALIDATION_ERROR',
              details: err.flatten(),
            },
          },
          { status: 422 }
        );
      }

      if (err instanceof AppError) {
        return NextResponse.json(
          {
            error: {
              message: err.message,
              code: err.code,
            },
          },
          { status: err.statusCode }
        );
      }

      console.error('[API_ERROR]', err); // Full server-side trace
      return NextResponse.json(
        {
          error: {
            message: 'Something went wrong. Please try again.',
            code: 'INTERNAL_SERVER_ERROR',
          },
        },
        { status: 500 }
      );
    }
  };
}
