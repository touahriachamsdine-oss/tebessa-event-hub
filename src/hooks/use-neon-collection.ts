'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { collectionChanged, listDocuments, type CollectionFilter } from '@/lib/neon-client';

export function useNeonCollection<T>(
  collection: string | null | undefined,
  filters: CollectionFilter = {},
  orderBy?: string,
  direction: 'asc' | 'desc' = 'asc'
) {
  const filtersKey = JSON.stringify(filters);
  const stableFilters = useMemo(() => JSON.parse(filtersKey) as CollectionFilter, [filtersKey]);
  const [data, setData] = useState<Array<T & { id: string }> | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(collection));
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    if (!collection) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }
    try {
      setError(null);
      const documents = await listDocuments<T>(collection, stableFilters, orderBy, direction);
      setData(documents);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError : new Error('Failed to load data'));
    } finally {
      setIsLoading(false);
    }
  }, [collection, stableFilters, orderBy, direction]);

  useEffect(() => {
    setIsLoading(true);
    void refresh();
    if (!collection) return;
    const eventName = collectionChanged(collection);
    window.addEventListener(eventName, refresh);
    const interval = window.setInterval(refresh, 30_000);
    return () => {
      window.removeEventListener(eventName, refresh);
      window.clearInterval(interval);
    };
  }, [collection, refresh]);

  return { data, isLoading, error };
}
