import type { User } from '../types/index.ts';

/**
 * Background synchronization of authenticated user profile to Cloud SQL.
 * Complies with UI Isolation constraint: stays silent in UI if offline.
 */
export async function syncUserToCloudSql(user: User): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const res = await fetch('/api/sql/users/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        uid: user.id,
        email: user.email || `${user.username}@pulsegrid.internal`,
        displayName: user.displayName,
        username: user.username,
        phoneNumber: user.phoneNumber,
        avatarUrl: user.avatarUrl,
      }),
    });

    if (!res.ok) {
      console.warn('Cloud SQL sync returned status:', res.status);
    }
  } catch (err) {
    // UI Isolation: Do not expose raw database errors to the user UI
    console.warn('Background Cloud SQL user sync caught error:', err);
  }
}
