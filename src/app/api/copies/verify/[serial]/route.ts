import { NextRequest, NextResponse } from 'next/server';
import { verifyCopy } from '@/lib/services/copy.service';
import { successResponse, errorResponse } from '@/lib/utils';

// Public endpoint - no auth required
export async function GET(req: NextRequest, { params }: { params: Promise<{ serial: string }> }) {
  try {
    const { serial } = await params;
    const result = await verifyCopy(serial);

    if (!result.isValid) {
      return NextResponse.json(
        successResponse({
          isValid: false,
          reason: result.reason,
        })
      );
    }

    return NextResponse.json(
      successResponse({
        isValid: true,
        copy: result.copy,
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      errorResponse(500, err.message || 'Verification failed'),
      { status: 500 }
    );
  }
}
