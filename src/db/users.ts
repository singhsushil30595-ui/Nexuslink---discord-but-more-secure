import { db } from './index.ts';
import { users } from './schema.ts';
import { eq } from 'drizzle-orm';

export interface UpsertUserData {
  uid: string;
  email: string;
  displayName?: string;
  username?: string;
  phoneNumber?: string;
  avatarUrl?: string;
}

export async function getOrCreateUser(data: UpsertUserData) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid: data.uid,
        email: data.email,
        displayName: data.displayName || null,
        username: data.username || null,
        phoneNumber: data.phoneNumber || null,
        avatarUrl: data.avatarUrl || null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: data.email,
          ...(data.displayName ? { displayName: data.displayName } : {}),
          ...(data.username ? { username: data.username } : {}),
          ...(data.avatarUrl ? { avatarUrl: data.avatarUrl } : {}),
          updatedAt: new Date(),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Failed to synchronize user record. Please try again later.', {
      cause: error,
    });
  }
}

export async function getUserByUid(uid: string) {
  try {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    return result[0] || null;
  } catch (error) {
    console.error('Database query failed in getUserByUid:', error);
    throw new Error('Failed to retrieve user record.', { cause: error });
  }
}

export async function getUsers() {
  try {
    return await db.select().from(users);
  } catch (error) {
    console.error('Database query failed in getUsers:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function updateUserStatus(uid: string, status: string) {
  try {
    const result = await db
      .update(users)
      .set({ status, updatedAt: new Date() })
      .where(eq(users.uid, uid))
      .returning();

    return result[0] || null;
  } catch (error) {
    console.error('Database query failed in updateUserStatus:', error);
    throw new Error('Failed to update user status.', { cause: error });
  }
}
