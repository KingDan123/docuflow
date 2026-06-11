import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/middleware';
import { getAllUsers } from '@/lib/services/user.service';
import { successResponse, errorResponse } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const { user, error } = await requireRole(req, 4); // Admin only
  if (error) return error;

  try {
    const { searchParams } = new URL(req.url);
    const role = searchParams.get('role') || undefined;
    const search = searchParams.get('search') || undefined;
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const users = await getAllUsers({ role, search, limit, offset });
    return NextResponse.json(successResponse({ users }));
  } catch (err: any) {
    return NextResponse.json(
      errorResponse(500, err.message || 'Failed to fetch users'),
      { status: 500 }
    );
  }
}
