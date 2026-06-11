import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/middleware';
import { getUserNotifications, getUnreadCount } from '@/lib/services/notification.service';
import { successResponse, errorResponse } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const { user, error } = await requireAuth(req);
  if (error) return error;

  try {
    const { searchParams } = new URL(req.url);
    const unreadOnly = searchParams.get('unread') === 'true';

    const notifications = await getUserNotifications(user!.sub, unreadOnly);
    const unreadCount = await getUnreadCount(user!.sub);

    return NextResponse.json(
      successResponse({
        notifications,
        unreadCount,
      })
    );
  } catch (err: any) {
    return NextResponse.json(
      errorResponse(500, err.message || 'Failed to fetch notifications'),
      { status: 500 }
    );
  }
}
