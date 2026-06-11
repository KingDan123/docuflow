import { db } from '@/db';
import { users, type NewUser, type User } from '@/db/schema';
import { eq, ilike, or, and } from 'drizzle-orm';
import { hashPassword, verifyPassword } from '@/lib/auth';
import { getRoleLevel } from '@/lib/utils';
import { createAuditLog } from './audit.service';
import { createNotification, getNotificationContent } from './notification.service';

export async function createUser(data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role?: string;
}) {
  // Check if user exists
  const existingUser = await db.query.users.findFirst({
    where: eq(users.email, data.email.toLowerCase()),
  });

  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  const passwordHash = await hashPassword(data.password);
  const role = (data.role || 'OWNER') as any;
  const roleLevel = getRoleLevel(role);
  const isSelfAuth = roleLevel >= 3; // HIGH_OFFICIAL and ADMIN can self-authenticate

  const newUser: NewUser = {
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email.toLowerCase(),
    passwordHash,
    role,
    roleLevel,
    isSelfAuth,
  };

  const [user] = await db.insert(users).values(newUser).returning();

  // Remove password hash from response
  const { passwordHash: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

export async function authenticateUser(email: string, password: string) {
  const user = await db.query.users.findFirst({
    where: eq(users.email, email.toLowerCase()),
  });

  if (!user) {
    throw new Error('Invalid credentials');
  }

  if (!user.isActive) {
    throw new Error('Account is deactivated');
  }

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) {
    throw new Error('Invalid credentials');
  }

  const { passwordHash: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

export async function getUserById(id: string) {
  const user = await db.query.users.findFirst({
    where: eq(users.id, id),
  });

  if (!user) {
    return null;
  }

  const { passwordHash: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

export async function updateUserRole(userId: string, newRole: string, adminId: string) {
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
  });

  if (!user) {
    throw new Error('User not found');
  }

  const roleLevel = getRoleLevel(newRole);
  const isSelfAuth = roleLevel >= 3;

  const [updated] = await db
    .update(users)
    .set({
      role: newRole as any,
      roleLevel,
      isSelfAuth,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId))
    .returning();

  // Create audit log
  await createAuditLog({
    actorId: adminId,
    action: 'ROLE_CHANGED',
    remarks: `Role changed from ${user.role} to ${newRole}`,
    metadata: { userId, previousRole: user.role, newRole },
  });

  // Notify user
  const notificationContent = getNotificationContent('ROLE_CHANGED', { newRole });
  await createNotification({
    userId,
    type: 'ROLE_CHANGED',
    ...notificationContent,
  });

  const { passwordHash: _, ...userWithoutPassword } = updated;
  return userWithoutPassword;
}

export async function toggleUserStatus(userId: string, isActive: boolean, adminId: string) {
  const [updated] = await db
    .update(users)
    .set({ isActive, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .returning();

  if (updated) {
    await createAuditLog({
      actorId: adminId,
      action: 'USER_DEACTIVATED',
      remarks: isActive ? 'User activated' : 'User deactivated',
      metadata: { userId, isActive },
    });
  }

  const { passwordHash: _, ...userWithoutPassword } = updated;
  return userWithoutPassword;
}

export async function getAllUsers(filters?: {
  role?: string;
  isActive?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const conditions: any[] = [];

  if (filters?.role) {
    conditions.push(eq(users.role, filters.role as any));
  }

  if (filters?.isActive !== undefined) {
    conditions.push(eq(users.isActive, filters.isActive));
  }

  if (filters?.search) {
    conditions.push(
      or(
        ilike(users.firstName, `%${filters.search}%`),
        ilike(users.lastName, `%${filters.search}%`),
        ilike(users.email, `%${filters.search}%`)
      )
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const allUsers = await db.query.users.findMany({
    where: whereClause,
    limit: filters?.limit || 50,
    offset: filters?.offset || 0,
    columns: {
      passwordHash: false, // Exclude password hash
    },
  });

  return allUsers;
}
