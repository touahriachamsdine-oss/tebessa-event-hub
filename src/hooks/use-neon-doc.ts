'use client';

import { useCallback, useEffect, useState } from 'react';
import { collectionChanged, getDocument } from '@/lib/neon-client';

export function useNeonDoc<T>(collection: string | null | undefined, id: string | null | undefined) {
  const [data, setData] = useState<(T & { id: string }) | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(collection && id));
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    if (!collection || !id) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }
    try {
      setError(null);
      setData(await getDocument<T>(collection, id));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError : new Error('Failed to load data'));
    } finally {
      setIsLoading(false);
    }
  }, [collection, id]);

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
  }, [collection, id, refresh]);

  return { data, isLoading, error };
}
