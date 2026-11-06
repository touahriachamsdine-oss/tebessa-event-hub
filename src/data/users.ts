import type { AppUser } from '@/types';

async function requestUsers<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { 'content-type': 'application/json' } : {}),
      ...init?.headers
    }
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(body?.error || `User request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const getUsers = () => requestUsers<AppUser[]>('/api/app-users');

export const getUserById = (id: string) =>
  requestUsers<AppUser>(`/api/app-users/${encodeURIComponent(id)}`);

export async function saveUsers(updatedUsers: AppUser[]): Promise<void> {
  await Promise.all(updatedUsers.map(({ id, ...user }) => updateUser(id, user)));
}

export async function findUserByEmail(email: string): Promise<AppUser | undefined> {
  const users = await getUsers();
  return users.find((user) => user.email.toLowerCase() === email.toLowerCase());
}

export function updateUser(userId: string, updates: Partial<AppUser>): Promise<void> {
  return requestUsers<void>(`/api/app-users/${encodeURIComponent(userId)}`, {
    method: 'PATCH',
    body: JSON.stringify(updates)
  });
}
