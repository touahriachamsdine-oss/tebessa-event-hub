'use client';

export type CollectionFilter = Record<string, string | number | boolean | null>;

const collectionChanged = (collection: string) => `neon:${collection}:changed`;

function notifyCollectionChanged(collection: string): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(collectionChanged(collection)));
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { 'content-type': 'application/json' } : {}),
      ...init?.headers
    }
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(body?.error || `Database request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export async function listDocuments<T>(
  collection: string,
  filters: CollectionFilter = {},
  orderBy?: string,
  direction: 'asc' | 'desc' = 'asc'
): Promise<Array<T & { id: string }>> {
  const params = new URLSearchParams();
  if (Object.keys(filters).length) params.set('filters', JSON.stringify(filters));
  if (orderBy) {
    params.set('orderBy', orderBy);
    params.set('direction', direction);
  }
  const query = params.size ? `?${params}` : '';
  const endpoint = collection === 'users'
    ? '/api/app-users'
    : `/api/app-data/${encodeURIComponent(collection)}`;
  return requestJson(`${endpoint}${query}`);
}

export async function getDocument<T>(
  collection: string,
  id: string
): Promise<(T & { id: string }) | null> {
  const endpoint = collection === 'users' ? '/api/app-users' : `/api/app-data/${encodeURIComponent(collection)}`;
  return requestJson(`${endpoint}/${encodeURIComponent(id)}`);
}

export async function createDocument<T extends Record<string, unknown>>(
  collection: string,
  data: T
): Promise<T & { id: string }> {
  const created = await requestJson<T & { id: string }>(
    `/api/app-data/${encodeURIComponent(collection)}`,
    { method: 'POST', body: JSON.stringify(data) }
  );
  notifyCollectionChanged(collection);
  return created;
}

export async function updateDocument<T extends Record<string, unknown>>(
  collection: string,
  id: string,
  data: Partial<T>
): Promise<T & { id: string }> {
  const updated = await requestJson<T & { id: string }>(
    `/api/app-data/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`,
    { method: 'PATCH', body: JSON.stringify(data) }
  );
  notifyCollectionChanged(collection);
  return updated;
}

export async function deleteDocument(collection: string, id: string): Promise<void> {
  await requestJson<void>(
    `/api/app-data/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`,
    { method: 'DELETE' }
  );
  notifyCollectionChanged(collection);
}

export async function getRegistrationCount(eventId: string): Promise<number> {
  const result = await requestJson<{ count: number }>(
    `/api/app-data/registrations/count?eventId=${encodeURIComponent(eventId)}`
  );
  return result.count;
}

export { collectionChanged };
