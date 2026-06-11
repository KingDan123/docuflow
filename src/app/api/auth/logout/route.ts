import { NextRequest, NextResponse } from 'next/server';
import { clearRefreshTokenCookie } from '@/lib/auth';
import { successResponse } from '@/lib/utils';

export async function POST(req: NextRequest) {
  await clearRefreshTokenCookie();

  return NextResponse.json(
    successResponse({}, 'Logout successful')
  );
}
