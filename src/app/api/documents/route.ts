import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/middleware';
import { createDocumentSchema } from '@/lib/validators';
import { createDocument, getUserDocuments } from '@/lib/services/document.service';
import { successResponse, errorResponse } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  try {
    const documents = await getUserDocuments(user!.sub, user!.role, user!.roleLevel);
    return NextResponse.json(successResponse({ documents }));
  } catch (err: any) {
    return NextResponse.json(
      errorResponse(500, err.message || 'Failed to fetch documents'),
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  try {
    const body = await req.json();
    const validatedData = createDocumentSchema.parse(body);

    const document = await createDocument({
      ...validatedData,
      ownerId: user!.sub,
      deadline: validatedData.deadline ? new Date(validatedData.deadline) : undefined,
    });

    return NextResponse.json(
      successResponse({ document }, 'Document created successfully'),
      { status: 201 }
    );
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json(
        errorResponse(400, 'Validation failed', err.errors),
        { status: 400 }
      );
    }

    return NextResponse.json(
      errorResponse(400, err.message || 'Failed to create document'),
      { status: 400 }
    );
  }
}
