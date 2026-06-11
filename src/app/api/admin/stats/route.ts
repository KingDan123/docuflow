import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/middleware';
import { getSystemStats } from '@/lib/services/admin.service';
import { successResponse, errorResponse } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const { user, error } = await requireRole(req, 4); // Admin only
  if (error) return error;

  try {
    const stats = await getSystemStats();
    return NextResponse.json(successResponse({ stats }));
  } catch (err: any) {
    return NextResponse.json(
      errorResponse(500, err.message || 'Failed to fetch stats'),
      { status: 500 }
    );
  }
}
