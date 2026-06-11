import { NextRequest, NextResponse } from 'next/server';
import { getRefreshTokenFromCookie, verifyRefreshToken, generateAccessToken } from '@/lib/auth';
import { successResponse, errorResponse } from '@/lib/utils';

export async function POST(req: NextRequest) {
  try {
    const refreshToken = await getRefreshTokenFromCookie();

    if (!refreshToken) {
      return NextResponse.json(
        errorResponse(401, 'Refresh token not found'),
        { status: 401 }
      );
    }

    // Verify refresh token
    const payload = await verifyRefreshToken(refreshToken);

    // Generate new access token
    const accessToken = await generateAccessToken({
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      roleLevel: payload.roleLevel,
    });

    return NextResponse.json(
      successResponse({ accessToken })
    );
  } catch (error: any) {
    return NextResponse.json(
      errorResponse(401, 'Invalid refresh token'),
      { status: 401 }
    );
  }
}
