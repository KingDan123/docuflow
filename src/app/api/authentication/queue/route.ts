import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/middleware';
import { getAuthenticatorQueue } from '@/lib/services/document.service';
import { successResponse, errorResponse } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const { user, error } = await requireRole(req, 2); // Authenticator and above
  if (error) return error;

  try {
    const queue = await getAuthenticatorQueue(user!.sub);
    return NextResponse.json(successResponse({ queue }));
  } catch (err: any) {
    return NextResponse.json(
      errorResponse(500, err.message || 'Failed to fetch queue'),
      { status: 500 }
    );
  }
}
