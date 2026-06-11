import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/middleware';
import { updateDocumentSchema } from '@/lib/validators';
import { getDocumentById, updateDocument, deleteDocument } from '@/lib/services/document.service';
import { successResponse, errorResponse } from '@/lib/utils';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  try {
    const { id } = await params;
    const document = await getDocumentById(id, user!.sub, user!.roleLevel);
    return NextResponse.json(successResponse({ document }));
  } catch (err: any) {
    return NextResponse.json(
      errorResponse(err.message.includes('not found') ? 404 : 403, err.message),
      { status: err.message.includes('not found') ? 404 : 403 }
    );
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  try {
    const { id } = await params;
    const body = await req.json();
    const validatedData = updateDocumentSchema.parse(body);

    const document = await updateDocument(id, user!.sub, {
      ...validatedData,
      deadline: validatedData.deadline ? new Date(validatedData.deadline) : undefined,
    });

    return NextResponse.json(successResponse({ document }, 'Document updated successfully'));
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json(
        errorResponse(400, 'Validation failed', err.errors),
        { status: 400 }
      );
    }

    return NextResponse.json(
      errorResponse(400, err.message || 'Failed to update document'),
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  try {
    const { id } = await params;
    await deleteDocument(id, user!.sub);
    return NextResponse.json(successResponse({}, 'Document deleted successfully'));
  } catch (err: any) {
    return NextResponse.json(
      errorResponse(400, err.message || 'Failed to delete document'),
      { status: 400 }
    );
  }
}
