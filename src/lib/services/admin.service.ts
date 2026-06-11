import { db } from '@/db';
import { documents, users, documentCopies, auditLogs } from '@/db/schema';
import { sql, eq, and, gte } from 'drizzle-orm';

export async function getSystemStats() {
  // Total counts
  const totalUsers = await db.select({ count: sql<number>`count(*)` }).from(users);
  const totalDocuments = await db.select({ count: sql<number>`count(*)` }).from(documents);
  const totalCopies = await db.select({ count: sql<number>`count(*)` }).from(documentCopies);

  // Documents by status
  const documentsByStatus = await db
    .select({
      status: documents.status,
      count: sql<number>`count(*)`,
    })
    .from(documents)
    .groupBy(documents.status);

  // Recent activity (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const recentDocuments = await db
    .select({ count: sql<number>`count(*)` })
    .from(documents)
    .where(gte(documents.createdAt, thirtyDaysAgo));

  const recentAuthentications = await db
    .select({ count: sql<number>`count(*)` })
    .from(documents)
    .where(
      and(
        eq(documents.status, 'AUTHENTICATED'),
        gte(documents.authenticatedAt, thirtyDaysAgo)
      )
    );

  // Users by role
  const usersByRole = await db
    .select({
      role: users.role,
      count: sql<number>`count(*)`,
    })
    .from(users)
    .groupBy(users.role);

  // Average processing time (submitted to authenticated)
  const avgProcessingTime = await db
    .select({
      avgHours: sql<number>`AVG(EXTRACT(EPOCH FROM (authenticated_at - submitted_at)) / 3600)`,
    })
    .from(documents)
    .where(and(eq(documents.status, 'AUTHENTICATED')));

  return {
    totalUsers: Number(totalUsers[0]?.count || 0),
    totalDocuments: Number(totalDocuments[0]?.count || 0),
    totalCopies: Number(totalCopies[0]?.count || 0),
    documentsByStatus: documentsByStatus.map((item) => ({
      status: item.status,
      count: Number(item.count),
    })),
    recentActivity: {
      documentsCreated: Number(recentDocuments[0]?.count || 0),
      documentsAuthenticated: Number(recentAuthentications[0]?.count || 0),
    },
    usersByRole: usersByRole.map((item) => ({
      role: item.role,
      count: Number(item.count),
    })),
    avgProcessingTimeHours: Number(avgProcessingTime[0]?.avgHours || 0),
  };
}

export async function getRecentActivity(limit = 20) {
  return db.query.auditLogs.findMany({
    limit,
    orderBy: (logs, { desc }) => [desc(logs.createdAt)],
    with: {
      actor: {
        columns: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
        },
      },
      document: {
        columns: {
          id: true,
          title: true,
          status: true,
        },
      },
    },
  });
}
