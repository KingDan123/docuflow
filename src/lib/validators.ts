import { z } from 'zod';

// Auth validators
export const registerSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// Document validators
export const createDocumentSchema = z.object({
  title: z.string().min(1, 'Title is required').max(500, 'Title too long'),
  content: z.string().optional(),
  documentType: z.enum(['WRITTEN', 'TEMPLATE', 'UPLOAD']),
  requiredRoleLevel: z.number().min(1).max(4).default(2),
  urgencyLevel: z.number().min(1).max(3).default(1),
  metadata: z.record(z.string(), z.any()).optional(),
  deadline: z.string().optional(),
});

export const updateDocumentSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  content: z.string().optional(),
  urgencyLevel: z.number().min(1).max(3).optional(),
  deadline: z.string().optional(),
});

// Authentication action validators
export const approveDocumentSchema = z.object({
  signatureAssetId: z.string().uuid('Invalid signature asset ID'),
  stampAssetId: z.string().uuid('Invalid stamp asset ID').optional(),
  placements: z.array(
    z.object({
      assetId: z.string().uuid(),
      type: z.enum(['SIGNATURE', 'STAMP']),
      page: z.number().min(1),
      x: z.number(),
      y: z.number(),
      width: z.number().positive(),
      height: z.number().positive(),
    })
  ),
  remarks: z.string().optional(),
});

export const rejectDocumentSchema = z.object({
  remarks: z.string().min(10, 'Please provide detailed remarks (at least 10 characters)'),
});

// Asset validators
export const uploadAssetSchema = z.object({
  assetType: z.enum(['SIGNATURE', 'STAMP']),
});

// Admin validators
export const updateUserRoleSchema = z.object({
  role: z.enum(['OWNER', 'AUTHENTICATOR', 'HIGH_OFFICIAL', 'ADMIN']),
});

export const toggleUserStatusSchema = z.object({
  isActive: z.boolean(),
});

// Copy sharing validators
export const shareCopySchema = z.object({
  email: z.string().email('Invalid email address').optional(),
  expiresInDays: z.number().min(1).max(365).optional(),
});

// Type exports
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;
export type UpdateDocumentInput = z.infer<typeof updateDocumentSchema>;
export type ApproveDocumentInput = z.infer<typeof approveDocumentSchema>;
export type RejectDocumentInput = z.infer<typeof rejectDocumentSchema>;
export type UploadAssetInput = z.infer<typeof uploadAssetSchema>;
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
export type ToggleUserStatusInput = z.infer<typeof toggleUserStatusSchema>;
export type ShareCopyInput = z.infer<typeof shareCopySchema>;
