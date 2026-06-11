import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  timestamp,
  integer,
  pgEnum,
  jsonb,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import 'dotenv/config';
// Enums
export const roleEnum = pgEnum('role', ['OWNER', 'AUTHENTICATOR', 'HIGH_OFFICIAL', 'ADMIN']);
export const documentStatusEnum = pgEnum('document_status', [
  'DRAFT',
  'PENDING_REVIEW',
  'UNDER_REVIEW',
  'AUTHENTICATED',
  'REJECTED',
  'EXPIRED',
]);
export const documentTypeEnum = pgEnum('document_type', ['WRITTEN', 'TEMPLATE', 'UPLOAD']);
export const assetTypeEnum = pgEnum('asset_type', ['SIGNATURE', 'STAMP']);
export const auditActionEnum = pgEnum('audit_action', [
  'CREATED',
  'SUBMITTED',
  'ASSIGNED',
  'VIEWED',
  'APPROVED',
  'REJECTED',
  'COPY_ISSUED',
  'SHARED',
  'ROLE_CHANGED',
  'USER_DEACTIVATED',
]);
export const notificationTypeEnum = pgEnum('notification_type', [
  'DOCUMENT_SUBMITTED',
  'DOCUMENT_APPROVED',
  'DOCUMENT_REJECTED',
  'DEADLINE_APPROACHING',
  'ROLE_CHANGED',
  'COPY_SHARED',
]);

// Users table
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  firstName: varchar('first_name', { length: 255 }).notNull(),
  lastName: varchar('last_name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: roleEnum('role').default('OWNER').notNull(),
  roleLevel: integer('role_level').default(1).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  isSelfAuth: boolean('is_self_auth').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Documents table
export const documents = pgTable('documents', {
  id: uuid('id').defaultRandom().primaryKey(),
  ownerId: uuid('owner_id')
    .references(() => users.id)
    .notNull(),
  assignedAuthenticatorId: uuid('assigned_authenticator_id').references(() => users.id),
  title: varchar('title', { length: 500 }).notNull(),
  content: text('content'),
  originalFileUrl: varchar('original_file_url', { length: 1000 }),
  processedFileUrl: varchar('processed_file_url', { length: 1000 }),
  status: documentStatusEnum('status').default('DRAFT').notNull(),
  documentType: documentTypeEnum('document_type').default('WRITTEN').notNull(),
  requiredRoleLevel: integer('required_role_level').default(2).notNull(),
  urgencyLevel: integer('urgency_level').default(1).notNull(),
  metadata: jsonb('metadata'),
  deadline: timestamp('deadline'),
  submittedAt: timestamp('submitted_at'),
  authenticatedAt: timestamp('authenticated_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// AuthAssets table
export const authAssets = pgTable('auth_assets', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .references(() => users.id)
    .notNull(),
  assetType: assetTypeEnum('asset_type').notNull(),
  fileUrl: varchar('file_url', { length: 1000 }).notNull(),
  fileName: varchar('file_name', { length: 255 }).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// AuditLogs table (immutable)
export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  documentId: uuid('document_id').references(() => documents.id),
  actorId: uuid('actor_id')
    .references(() => users.id)
    .notNull(),
  action: auditActionEnum('action').notNull(),
  previousStatus: varchar('previous_status', { length: 50 }),
  newStatus: varchar('new_status', { length: 50 }),
  remarks: text('remarks'),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// DocumentCopies table
export const documentCopies = pgTable(
  'document_copies',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    documentId: uuid('document_id')
      .references(() => documents.id)
      .notNull(),
    issuedToId: uuid('issued_to_id')
      .references(() => users.id)
      .notNull(),
    serialNumber: varchar('serial_number', { length: 50 }).notNull().unique(),
    qrCodeUrl: varchar('qr_code_url', { length: 1000 }),
    certifiedFileUrl: varchar('certified_file_url', { length: 1000 }).notNull(),
    isValid: boolean('is_valid').default(true).notNull(),
    expiresAt: timestamp('expires_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => ({
    serialNumberIdx: uniqueIndex('serial_number_idx').on(table.serialNumber),
  })
);

// Notifications table
export const notifications = pgTable('notifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .references(() => users.id)
    .notNull(),
  documentId: uuid('document_id').references(() => documents.id),
  type: notificationTypeEnum('type').notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  isRead: boolean('is_read').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Type exports for TypeScript inference
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Document = typeof documents.$inferSelect;
export type NewDocument = typeof documents.$inferInsert;
export type AuthAsset = typeof authAssets.$inferSelect;
export type NewAuthAsset = typeof authAssets.$inferInsert;
export type AuditLog = typeof auditLogs.$inferSelect;
export type NewAuditLog = typeof auditLogs.$inferInsert;
export type DocumentCopy = typeof documentCopies.$inferSelect;
export type NewDocumentCopy = typeof documentCopies.$inferInsert;
export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  ownedDocuments: many(documents, { relationName: 'owner' }),
  assignedDocuments: many(documents, { relationName: 'authenticator' }),
  assets: many(authAssets),
  auditLogs: many(auditLogs),
  notifications: many(notifications),
  issuedCopies: many(documentCopies),
}));

export const documentsRelations = relations(documents, ({ one, many }) => ({
  owner: one(users, {
    fields: [documents.ownerId],
    references: [users.id],
    relationName: 'owner',
  }),
  authenticator: one(users, {
    fields: [documents.assignedAuthenticatorId],
    references: [users.id],
    relationName: 'authenticator',
  }),
  auditLogs: many(auditLogs),
  copies: many(documentCopies),
  notifications: many(notifications),
}));

export const authAssetsRelations = relations(authAssets, ({ one }) => ({
  user: one(users, {
    fields: [authAssets.userId],
    references: [users.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  document: one(documents, {
    fields: [auditLogs.documentId],
    references: [documents.id],
  }),
  actor: one(users, {
    fields: [auditLogs.actorId],
    references: [users.id],
  }),
}));

export const documentCopiesRelations = relations(documentCopies, ({ one }) => ({
  document: one(documents, {
    fields: [documentCopies.documentId],
    references: [documents.id],
  }),
  issuedTo: one(users, {
    fields: [documentCopies.issuedToId],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
  document: one(documents, {
    fields: [notifications.documentId],
    references: [documents.id],
  }),
}));
