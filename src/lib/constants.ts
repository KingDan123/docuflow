// Role levels for authorization checks
export const ROLE_LEVELS = {
  OWNER: 1,
  AUTHENTICATOR: 2,
  HIGH_OFFICIAL: 3,
  ADMIN: 4,
} as const;

// Document status values
export const DOCUMENT_STATUS = {
  DRAFT: 'DRAFT',
  PENDING_REVIEW: 'PENDING_REVIEW',
  UNDER_REVIEW: 'UNDER_REVIEW',
  AUTHENTICATED: 'AUTHENTICATED',
  REJECTED: 'REJECTED',
  EXPIRED: 'EXPIRED',
} as const;

// Document types
export const DOCUMENT_TYPES = {
  WRITTEN: 'WRITTEN',
  TEMPLATE: 'TEMPLATE',
  UPLOAD: 'UPLOAD',
} as const;

// Asset types
export const ASSET_TYPES = {
  SIGNATURE: 'SIGNATURE',
  STAMP: 'STAMP',
} as const;

// Notification types
export const NOTIFICATION_TYPES = {
  DOCUMENT_SUBMITTED: 'DOCUMENT_SUBMITTED',
  DOCUMENT_APPROVED: 'DOCUMENT_APPROVED',
  DOCUMENT_REJECTED: 'DOCUMENT_REJECTED',
  DEADLINE_APPROACHING: 'DEADLINE_APPROACHING',
  ROLE_CHANGED: 'ROLE_CHANGED',
  COPY_SHARED: 'COPY_SHARED',
} as const;

// Audit actions
export const AUDIT_ACTIONS = {
  CREATED: 'CREATED',
  SUBMITTED: 'SUBMITTED',
  ASSIGNED: 'ASSIGNED',
  VIEWED: 'VIEWED',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  COPY_ISSUED: 'COPY_ISSUED',
  SHARED: 'SHARED',
  ROLE_CHANGED: 'ROLE_CHANGED',
  USER_DEACTIVATED: 'USER_DEACTIVATED',
} as const;

// JWT expiry times
export const JWT_EXPIRY = {
  ACCESS_TOKEN: '15m',
  REFRESH_TOKEN: '7d',
} as const;

// File upload limits
export const FILE_LIMITS = {
  MAX_DOCUMENT_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_ASSET_SIZE: 2 * 1024 * 1024, // 2MB
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  ALLOWED_ASSET_TYPES: ['image/png', 'image/svg+xml'],
} as const;

// Serial number format
export const SERIAL_PREFIX = 'DCF';
