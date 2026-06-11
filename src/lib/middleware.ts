import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from './auth';
import { errorResponse } from './utils';

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    sub: string;
    email: string;
    role: string;
    roleLevel: number;
  };
}

export async function requireAuth(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  const user = await getCurrentUser(authHeader);

  if (!user) {
    return {
      error: NextResponse.json(errorResponse(401, 'Unauthorized'), { status: 401 }),
    };
  }

  return { user };
}

export async function requireRole(req: NextRequest, minimumLevel: number) {
  const { user, error } = await requireAuth(req);

  if (error) {
    return { error };
  }

  if (user && user.roleLevel < minimumLevel) {
    return {
      error: NextResponse.json(
        errorResponse(403, 'Insufficient permissions'),
        { status: 403 }
      ),
    };
  }

  return { user };
}
