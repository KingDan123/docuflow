import { db } from '@/db';
import { documents, type NewDocument } from '@/db/schema';
import { eq, and, or, desc, sql } from 'drizzle-orm';
import { createAuditLog } from './audit.service';
import { createNotification, getNotificationContent } from './notification.service';
import { canSelfAuthenticate } from '@/lib/utils';

export async function createDocument(data: {
  ownerId: string;
  title: string;
  content?: string;
  documentType: string;
  originalFileUrl?: string;
  requiredRoleLevel?: number;
  urgencyLevel?: number;
  metadata?: Record<string, any>;
  deadline?: Date;
}) {
  const newDocument: NewDocument = {
    ownerId: data.ownerId,
    title: data.title,
    content: data.content,
    documentType: data.documentType as any,
    originalFileUrl: data.originalFileUrl,
    requiredRoleLevel: data.requiredRoleLevel || 2,
    urgencyLevel: data.urgencyLevel || 1,
    metadata: data.metadata,
    deadline: data.deadline,
    status: 'DRAFT',
  };

  const [document] = await db.insert(documents).values(newDocument).returning();

  // Create audit log
  await createAuditLog({
    documentId: document.id,
    actorId: data.ownerId,
    action: 'CREATED',
    newStatus: 'DRAFT',
  });

  return document;
}

export async function getDocumentById(documentId: string, userId: string, userRoleLevel: number) {
  const document = await db.query.documents.findFirst({
    where: eq(documents.id, documentId),
    with: {
      owner: {
        columns: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
        },
      },
      authenticator: {
        columns: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
        },
      },
      auditLogs: {
        orderBy: (logs, { desc }) => [desc(logs.createdAt)],
        with: {
          actor: {
            columns: {
              id: true,
              firstName: true,
              lastName: true,
              role: true,
            },
          },
        },
      },
      copies: true,
    },
  });

  if (!document) {
    throw new Error('Document not found');
  }

  // Check access: owner, assigned authenticator, or admin
  const hasAccess =
    document.ownerId === userId ||
    document.assignedAuthenticatorId === userId ||
    userRoleLevel >= 4; // Admin

  if (!hasAccess) {
    throw new Error('Access denied');
  }

  // Log view action
  await createAuditLog({
    documentId: document.id,
    actorId: userId,
    action: 'VIEWED',
  });

  return document;
}

export async function getUserDocuments(userId: string, role: string, roleLevel: number) {
  let whereClause;

  if (roleLevel >= 4) {
    // Admin sees all
    whereClause = undefined;
  } else if (roleLevel >= 2) {
    // Authenticator sees assigned documents
    whereClause = or(eq(documents.ownerId, userId), eq(documents.assignedAuthenticatorId, userId));
  } else {
    // Owner sees only their documents
    whereClause = eq(documents.ownerId, userId);
  }

  return db.query.documents.findMany({
    where: whereClause,
    orderBy: desc(documents.createdAt),
    with: {
      owner: {
        columns: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
      authenticator: {
        columns: {
          id: true,
          firstName: true,
          lastName: true,
        },
      },
    },
  });
}

export async function updateDocument(
  documentId: string,
  userId: string,
  updates: {
    title?: string;
    content?: string;
    urgencyLevel?: number;
    deadline?: Date;
  }
) {
  // Verify ownership
  const document = await db.query.documents.findFirst({
    where: eq(documents.id, documentId),
  });

  if (!document) {
    throw new Error('Document not found');
  }

  if (document.ownerId !== userId) {
    throw new Error('Only the owner can update this document');
  }

  if (document.status !== 'DRAFT') {
    throw new Error('Only draft documents can be updated');
  }

  const [updated] = await db
    .update(documents)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(documents.id, documentId))
    .returning();

  return updated;
}

export async function submitDocument(documentId: string, userId: string, userRoleLevel: number) {
  const document = await db.query.documents.findFirst({
    where: eq(documents.id, documentId),
  });

  if (!document) {
    throw new Error('Document not found');
  }

  if (document.ownerId !== userId) {
    throw new Error('Only the owner can submit this document');
  }

  if (document.status !== 'DRAFT') {
    throw new Error('Document has already been submitted');
  }

  // Check if user can self-authenticate
  if (canSelfAuthenticate(userRoleLevel, document.requiredRoleLevel)) {
    // Self-authentication path (HIGH_OFFICIAL, ADMIN)
    const [updated] = await db
      .update(documents)
      .set({
        status: 'AUTHENTICATED',
        assignedAuthenticatorId: userId,
        submittedAt: new Date(),
        authenticatedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(documents.id, documentId))
      .returning();

    await createAuditLog({
      documentId: document.id,
      actorId: userId,
      action: 'APPROVED',
      previousStatus: 'DRAFT',
      newStatus: 'AUTHENTICATED',
      remarks: 'Self-authenticated',
    });

    return updated;
  }

  // Find available authenticator
  const authenticator = await findAuthenticator(document.requiredRoleLevel, document.urgencyLevel);

  if (!authenticator) {
    throw new Error('No authenticator available for this document');
  }

  const [updated] = await db
    .update(documents)
    .set({
      status: 'PENDING_REVIEW',
      assignedAuthenticatorId: authenticator.id,
      submittedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(documents.id, documentId))
    .returning();

  // Create audit log
  await createAuditLog({
    documentId: document.id,
    actorId: userId,
    action: 'SUBMITTED',
    previousStatus: 'DRAFT',
    newStatus: 'PENDING_REVIEW',
  });

  await createAuditLog({
    documentId: document.id,
    actorId: authenticator.id,
    action: 'ASSIGNED',
    newStatus: 'PENDING_REVIEW',
  });

  // Notify authenticator
  const notificationContent = getNotificationContent('DOCUMENT_SUBMITTED', {
    title: document.title,
  });
  await createNotification({
    userId: authenticator.id,
    documentId: document.id,
    type: 'DOCUMENT_SUBMITTED',
    ...notificationContent,
  });

  return updated;
}

async function findAuthenticator(requiredRoleLevel: number, urgencyLevel: number) {
  // Find eligible authenticators
  const eligibleUsers = await db.query.users.findMany({
    where: and(
      sql`${sql.identifier('role_level')} >= ${requiredRoleLevel}`,
      eq(sql.identifier('is_active'), true)
    ),
  });

  if (eligibleUsers.length === 0) {
    return null;
  }

  // For MVP, use simple round-robin (first available)
  // Post-MVP: implement queue depth checking
  return eligibleUsers[0];
}

export async function getAuthenticatorQueue(authenticatorId: string) {
  return db.query.documents.findMany({
    where: and(
      eq(documents.assignedAuthenticatorId, authenticatorId),
      or(eq(documents.status, 'PENDING_REVIEW'), eq(documents.status, 'UNDER_REVIEW'))
    ),
    orderBy: [desc(documents.urgencyLevel), desc(documents.submittedAt)],
    with: {
      owner: {
        columns: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });
}

export async function deleteDocument(documentId: string, userId: string) {
  const document = await db.query.documents.findFirst({
    where: eq(documents.id, documentId),
  });

  if (!document) {
    throw new Error('Document not found');
  }

  if (document.ownerId !== userId) {
    throw new Error('Only the owner can delete this document');
  }

  if (document.status !== 'DRAFT') {
    throw new Error('Only draft documents can be deleted');
  }

  await db.delete(documents).where(eq(documents.id, documentId));
}
