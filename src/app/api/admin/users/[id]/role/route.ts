import { NextRequest, NextResponse } from 'next/server';
import { requireRole } from '@/lib/middleware';
import { updateUserRoleSchema } from '@/lib/validators';
import { updateUserRole } from '@/lib/services/user.service';
import { successResponse, errorResponse } from '@/lib/utils';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { user, error } = await requireRole(req, 4); // Admin only
  if (error) return error;

  try {
    const { id } = await params;
    const body = await req.json();
    const validatedData = updateUserRoleSchema.parse(body);

    const updatedUser = await updateUserRole(id, validatedData.role, user!.sub);

    return NextResponse.json(
      successResponse({ user: updatedUser }, 'User role updated successfully')
    );
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json(
        errorResponse(400, 'Validation failed', err.errors),
        { status: 400 }
      );
    }

    return NextResponse.json(
      errorResponse(400, err.message || 'Failed to update user role'),
      { status: 400 }
    );
  }
}
