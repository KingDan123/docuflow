import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format date utilities
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Generate serial number for certified copies
export function generateSerial(): string {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const randomStr = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `DCF-${dateStr}-${randomStr}`;
}

// Role level helpers
export function getRoleLevel(role: string): number {
  const levels: Record<string, number> = {
    OWNER: 1,
    AUTHENTICATOR: 2,
    HIGH_OFFICIAL: 3,
    ADMIN: 4,
  };
  return levels[role] || 1;
}

export function canSelfAuthenticate(userRoleLevel: number, requiredRoleLevel: number): boolean {
  return userRoleLevel >= requiredRoleLevel;
}

// Status color helpers for UI
export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    DRAFT: 'bg-slate-100 text-slate-600 border-slate-200',
    PENDING_REVIEW: 'bg-amber-50 text-amber-700 border-amber-200',
    UNDER_REVIEW: 'bg-blue-50 text-blue-700 border-blue-200',
    AUTHENTICATED: 'bg-green-50 text-green-700 border-green-200',
    REJECTED: 'bg-red-50 text-red-700 border-red-200',
    EXPIRED: 'bg-gray-50 text-gray-500 border-gray-200',
  };
  return colors[status] || colors.DRAFT;
}

// API Response helpers
export class ApiError extends Error {
  statusCode: number;
  errors: any[];

  constructor(statusCode: number, message: string, errors: any[] = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.name = 'ApiError';
  }
}

export function successResponse<T>(data: T, message?: string) {
  return {
    success: true,
    data,
    ...(message && { message }),
  };
}

export function errorResponse(statusCode: number, message: string, errors: any[] = []) {
  return {
    success: false,
    statusCode,
    message,
    ...(errors.length > 0 && { errors }),
  };
}
