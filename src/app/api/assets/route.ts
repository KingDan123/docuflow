import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/middleware';
import { getActiveUserAssets } from '@/lib/services/asset.service';
import { successResponse, errorResponse } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  try {
    const assets = await getActiveUserAssets(user!.sub);
    return NextResponse.json(successResponse({ assets }));
  } catch (err: any) {
    return NextResponse.json(
      errorResponse(500, err.message || 'Failed to fetch assets'),
      { status: 500 }
    );
  }
}

// For MVP, we'll simulate asset upload
// In production, this would handle multipart/form-data with file upload to S3
export async function POST(req: NextRequest) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  try {
    // MVP: Simulate asset creation
    return NextResponse.json(
      successResponse(
        { message: 'Asset upload endpoint - implement with file storage in production' },
        'Asset endpoint ready'
      )
    );
  } catch (err: any) {
    return NextResponse.json(
      errorResponse(400, err.message || 'Failed to upload asset'),
      { status: 400 }
    );
  }
}
