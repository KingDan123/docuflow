import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/middleware';
import { approveDocumentSchema } from '@/lib/validators';
import { approveDocument } from '@/lib/services/authentication.service';
import { successResponse, errorResponse } from '@/lib/utils';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requireRole(req, 2); // Authenticator and above
  if (error) return error;

  try {
    const { id } = await params;
    const body = await req.json();
    const validatedData = approveDocumentSchema.parse(body);

    const result = await approveDocument({
      documentId: id,
      authenticatorId: user!.sub,
      ...validatedData,
    });

    return NextResponse.json(
      successResponse(result, 'Document authenticated successfully'),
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
      errorResponse(400, err.message || 'Failed to approve document'),
      { status: 400 }
    );
  }
}
