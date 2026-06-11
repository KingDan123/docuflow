import { db } from '@/db';
import { documentCopies } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { createAuditLog } from './audit.service';
import { createNotification, getNotificationContent } from './notification.service';

export async function getDocumentCopies(documentId: string) {
  return db.query.documentCopies.findMany({
    where: eq(documentCopies.documentId, documentId),
    orderBy: (copies, { desc }) => [desc(copies.createdAt)],
    with: {
      issuedTo: {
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

export async function getCopyBySerialNumber(serialNumber: string) {
  return db.query.documentCopies.findFirst({
    where: eq(documentCopies.serialNumber, serialNumber),
    with: {
      document: {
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
              email: true,
              role: true,
            },
          },
        },
      },
      issuedTo: {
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

export async function verifyCopy(serialNumber: string) {
  const copy = await getCopyBySerialNumber(serialNumber);

  if (!copy) {
    return {
      isValid: false,
      reason: 'NOT_FOUND',
    };
  }

  if (!copy.isValid) {
    return {
      isValid: false,
      reason: 'INVALIDATED',
      copy,
    };
  }

  if (copy.expiresAt && new Date(copy.expiresAt) < new Date()) {
    return {
      isValid: false,
      reason: 'EXPIRED',
      copy,
    };
  }

  return {
    isValid: true,
    copy,
  };
}

export async function shareCopy(copyId: string, userId: string, recipientEmail?: string) {
  const copy = await db.query.documentCopies.findFirst({
    where: eq(documentCopies.id, copyId),
    with: {
      document: {
        with: {
          owner: true,
        },
      },
    },
  });

  if (!copy) {
    throw new Error('Copy not found');
  }

  // Verify user has access
  if (copy.issuedToId !== userId && copy.document.ownerId !== userId) {
    throw new Error('Not authorized to share this copy');
  }

  // Create audit log
  await createAuditLog({
    documentId: copy.documentId,
    actorId: userId,
    action: 'SHARED',
    remarks: recipientEmail ? `Shared with ${recipientEmail}` : 'Share link generated',
    metadata: { copyId, recipientEmail },
  });

  // In production: send email if recipientEmail provided
  // For MVP: return share link

  const shareLink = `${process.env.NEXT_PUBLIC_APP_URL}/verify/${copy.serialNumber}`;

  return {
    shareLink,
    copy,
  };
}

export async function invalidateCopy(copyId: string, userId: string) {
  const copy = await db.query.documentCopies.findFirst({
    where: eq(documentCopies.id, copyId),
    with: {
      document: true,
    },
  });

  if (!copy) {
    throw new Error('Copy not found');
  }

  // Only owner can invalidate
  if (copy.document.ownerId !== userId) {
    throw new Error('Not authorized to invalidate this copy');
  }

  const [updated] = await db
    .update(documentCopies)
    .set({ isValid: false })
    .where(eq(documentCopies.id, copyId))
    .returning();

  await createAuditLog({
    documentId: copy.documentId,
    actorId: userId,
    action: 'COPY_ISSUED',
    remarks: `Copy ${copy.serialNumber} invalidated`,
    metadata: { copyId, action: 'invalidate' },
  });

  return updated;
}
