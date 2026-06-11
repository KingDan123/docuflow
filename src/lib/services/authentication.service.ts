import { db } from '@/db';
import { documents, documentCopies, authAssets, type NewDocumentCopy } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { createAuditLog } from './audit.service';
import { createNotification, getNotificationContent } from './notification.service';
import { embedAuthAssets, addQRCodeToPDF } from './pdf.service';
import { generateVerificationQRDataURL } from './qr.service';
import { generateSerial } from '@/lib/utils';

interface ApproveDocumentParams {
  documentId: string;
  authenticatorId: string;
  signatureAssetId: string;
  stampAssetId?: string;
  placements: Array<{
    assetId: string;
    type: 'SIGNATURE' | 'STAMP';
    page: number;
    x: number;
    y: number;
    width: number;
    height: number;
  }>;
  remarks?: string;
}

export async function approveDocument(params: ApproveDocumentParams) {
  // Get document
  const document = await db.query.documents.findFirst({
    where: eq(documents.id, params.documentId),
    with: {
      owner: true,
    },
  });

  if (!document) {
    throw new Error('Document not found');
  }

  // Verify status
  if (!['PENDING_REVIEW', 'UNDER_REVIEW'].includes(document.status)) {
    throw new Error('Document is not in a reviewable state');
  }

  // Verify authenticator assignment or sufficient role level
  if (document.assignedAuthenticatorId !== params.authenticatorId) {
    // Check if authenticator has sufficient role level
    const authenticator = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.id, params.authenticatorId),
    });

    if (!authenticator || authenticator.roleLevel < document.requiredRoleLevel) {
      throw new Error('Not authorized to authenticate this document');
    }
  }

  // Get signature and stamp assets
  const signatureAsset = await db.query.authAssets.findFirst({
    where: and(
      eq(authAssets.id, params.signatureAssetId),
      eq(authAssets.userId, params.authenticatorId),
      eq(authAssets.isActive, true)
    ),
  });

  if (!signatureAsset) {
    throw new Error('Signature asset not found or inactive');
  }

  let stampAsset = null;
  if (params.stampAssetId) {
    stampAsset = await db.query.authAssets.findFirst({
      where: and(
        eq(authAssets.id, params.stampAssetId),
        eq(authAssets.userId, params.authenticatorId),
        eq(authAssets.isActive, true)
      ),
    });
  }

  // For MVP, simulate PDF processing
  // In production, this would:
  // 1. Fetch original PDF from S3
  // 2. Embed signature and stamp at specified coordinates
  // 3. Generate QR code
  // 4. Add QR code to PDF
  // 5. Upload certified PDF to S3

  const serialNumber = generateSerial();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  // Generate QR code (data URL for MVP)
  const qrCodeDataURL = await generateVerificationQRDataURL(serialNumber, baseUrl);

  // For MVP: store QR as data URL
  // In production: upload to S3 and store URL
  const certifiedFileUrl = document.originalFileUrl || `#certified-${document.id}`;

  // Create certified copy
  const newCopy: NewDocumentCopy = {
    documentId: document.id,
    issuedToId: document.ownerId,
    serialNumber,
    qrCodeUrl: qrCodeDataURL, // In production: S3 URL
    certifiedFileUrl,
  };

  const [copy] = await db.insert(documentCopies).values(newCopy).returning();

  // Update document status
  const [updatedDoc] = await db
    .update(documents)
    .set({
      status: 'AUTHENTICATED',
      authenticatedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(documents.id, params.documentId))
    .returning();

  // Create audit logs
  await createAuditLog({
    documentId: document.id,
    actorId: params.authenticatorId,
    action: 'APPROVED',
    previousStatus: document.status,
    newStatus: 'AUTHENTICATED',
    remarks: params.remarks,
    metadata: {
      signatureAssetId: params.signatureAssetId,
      stampAssetId: params.stampAssetId,
      placements: params.placements,
    },
  });

  await createAuditLog({
    documentId: document.id,
    actorId: params.authenticatorId,
    action: 'COPY_ISSUED',
    remarks: `Certified copy issued: ${serialNumber}`,
    metadata: { copyId: copy.id, serialNumber },
  });

  // Notify owner
  const notificationContent = getNotificationContent('DOCUMENT_APPROVED', {
    title: document.title,
  });
  await createNotification({
    userId: document.ownerId,
    documentId: document.id,
    type: 'DOCUMENT_APPROVED',
    ...notificationContent,
  });

  return {
    document: updatedDoc,
    copy,
  };
}

export async function rejectDocument(
  documentId: string,
  authenticatorId: string,
  remarks: string
) {
  // Get document
  const document = await db.query.documents.findFirst({
    where: eq(documents.id, documentId),
  });

  if (!document) {
    throw new Error('Document not found');
  }

  // Verify status
  if (!['PENDING_REVIEW', 'UNDER_REVIEW'].includes(document.status)) {
    throw new Error('Document is not in a reviewable state');
  }

  // Verify authenticator
  if (document.assignedAuthenticatorId !== authenticatorId) {
    const authenticator = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.id, authenticatorId),
    });

    if (!authenticator || authenticator.roleLevel < document.requiredRoleLevel) {
      throw new Error('Not authorized to reject this document');
    }
  }

  // Update document status
  const [updated] = await db
    .update(documents)
    .set({
      status: 'REJECTED',
      updatedAt: new Date(),
    })
    .where(eq(documents.id, documentId))
    .returning();

  // Create audit log
  await createAuditLog({
    documentId: document.id,
    actorId: authenticatorId,
    action: 'REJECTED',
    previousStatus: document.status,
    newStatus: 'REJECTED',
    remarks,
  });

  // Notify owner
  const notificationContent = getNotificationContent('DOCUMENT_REJECTED', {
    title: document.title,
    remarks,
  });
  await createNotification({
    userId: document.ownerId,
    documentId: document.id,
    type: 'DOCUMENT_REJECTED',
    ...notificationContent,
  });

  return updated;
}

export async function updateDocumentStatus(
  documentId: string,
  authenticatorId: string,
  status: 'UNDER_REVIEW' | 'PENDING_REVIEW'
) {
  const [updated] = await db
    .update(documents)
    .set({ status, updatedAt: new Date() })
    .where(eq(documents.id, documentId))
    .returning();

  return updated;
}
