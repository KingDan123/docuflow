import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/middleware';
import { submitDocument } from '@/lib/services/document.service';
import { successResponse, errorResponse } from '@/lib/utils';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  try {
    const { id } = await params;
    const document = await submitDocument(id, user!.sub, user!.roleLevel);
    return NextResponse.json(successResponse({ document }, 'Document submitted successfully'));
  } catch (err: any) {
    return NextResponse.json(
      errorResponse(400, err.message || 'Failed to submit document'),
      { status: 400 }
    );
  }
}
