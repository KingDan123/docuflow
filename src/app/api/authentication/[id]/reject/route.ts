import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/middleware';
import { rejectDocumentSchema } from '@/lib/validators';
import { rejectDocument } from '@/lib/services/authentication.service';
import { successResponse, errorResponse } from '@/lib/utils';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requireRole(req, 2); // Authenticator and above
  if (error) return error;

  try {
    const { id } = await params;
    const body = await req.json();
    const validatedData = rejectDocumentSchema.parse(body);

    const document = await rejectDocument(id, user!.sub, validatedData.remarks);

    return NextResponse.json(
      successResponse({ document }, 'Document rejected successfully'),
      { status: 200 }
    );
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json(
        errorResponse(400, 'Validation failed', err.errors),
        { status: 400 }
      );
    }

    return NextResponse.json(
      errorResponse(400, err.message || 'Failed to reject document'),
      { status: 400 }
    );
  }
}
