import { db } from '@/db';
import { auditLogs, type NewAuditLog } from '@/db/schema';

interface CreateAuditLogParams {
  documentId?: string;
  actorId: string;
  action: string;
  previousStatus?: string;
  newStatus?: string;
  remarks?: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, any>;
}

export async function createAuditLog(params: CreateAuditLogParams) {
  const newLog: NewAuditLog = {
    documentId: params.documentId,
    actorId: params.actorId,
    action: params.action as any,
    previousStatus: params.previousStatus,
    newStatus: params.newStatus,
    remarks: params.remarks,
    ipAddress: params.ipAddress,
    userAgent: params.userAgent,
    metadata: params.metadata,
  };

  const [log] = await db.insert(auditLogs).values(newLog).returning();
  return log;
}

export async function getDocumentAuditTrail(documentId: string) {
  return db.query.auditLogs.findMany({
    where: (logs, { eq }) => eq(logs.documentId, documentId),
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
    },
  });
}

export async function getAllAuditLogs(filters?: {
  actorId?: string;
  documentId?: string;
  action?: string;
  limit?: number;
  offset?: number;
}) {
  // Build where clause dynamically
  const conditions: any[] = [];
  
  return db.query.auditLogs.findMany({
    limit: filters?.limit || 50,
    offset: filters?.offset || 0,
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
