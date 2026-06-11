import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getUserById } from '@/lib/services/user.service';
import { successResponse, errorResponse } from '@/lib/utils';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const currentUser = await getCurrentUser(authHeader);

    if (!currentUser) {
      return NextResponse.json(
        errorResponse(401, 'Unauthorized'),
        { status: 401 }
      );
    }

    const user = await getUserById(currentUser.sub);

    if (!user) {
      return NextResponse.json(
        errorResponse(404, 'User not found'),
        { status: 404 }
      );
    }

    return NextResponse.json(successResponse({ user }));
  } catch (error: any) {
    return NextResponse.json(
      errorResponse(401, 'Unauthorized'),
      { status: 401 }
    );
  }
}
