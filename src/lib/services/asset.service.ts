import { db } from '@/db';
import { authAssets, type NewAuthAsset } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

export async function createAuthAsset(data: {
  userId: string;
  assetType: 'SIGNATURE' | 'STAMP';
  fileUrl: string;
  fileName: string;
}) {
  const newAsset: NewAuthAsset = {
    userId: data.userId,
    assetType: data.assetType as any,
    fileUrl: data.fileUrl,
    fileName: data.fileName,
  };

  const [asset] = await db.insert(authAssets).values(newAsset).returning();
  return asset;
}

export async function getUserAssets(userId: string, assetType?: 'SIGNATURE' | 'STAMP') {
  const whereClause = assetType
    ? and(eq(authAssets.userId, userId), eq(authAssets.assetType, assetType))
    : eq(authAssets.userId, userId);

  return db.query.authAssets.findMany({
    where: whereClause,
    orderBy: (assets, { desc }) => [desc(assets.createdAt)],
  });
}

export async function getActiveUserAssets(userId: string) {
  return db.query.authAssets.findMany({
    where: and(eq(authAssets.userId, userId), eq(authAssets.isActive, true)),
    orderBy: (assets, { desc }) => [desc(assets.createdAt)],
  });
}

export async function deleteAuthAsset(assetId: string, userId: string) {
  // Soft delete: set isActive to false
  const [updated] = await db
    .update(authAssets)
    .set({ isActive: false })
    .where(and(eq(authAssets.id, assetId), eq(authAssets.userId, userId)))
    .returning();

  if (!updated) {
    throw new Error('Asset not found or unauthorized');
  }

  return updated;
}

export async function getAssetById(assetId: string) {
  return db.query.authAssets.findFirst({
    where: eq(authAssets.id, assetId),
  });
}
