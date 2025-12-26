'use client';

import { useEffect, useState } from 'react';
import type { CommunityApiResponse } from '@/lib/communityApiTypes';

interface UseCommunityDataResult {
  data: CommunityApiResponse | null;
  isLoading: boolean;
  error: Error | null;
}

/**
 * Custom hook to fetch community data from the API.
 * Centralizes the fetch logic to avoid duplication across components.
 *
 * @returns Object containing data, loading state, and error
 *
 * @example
 * ```tsx
 * const { data, isLoading, error } = useCommunityData();
 * if (isLoading) return <Loading />;
 * if (error) return <Error message={error.message} />;
 * return <Chart data={data} />;
 * ```
 */
export function useCommunityData(): UseCommunityDataResult {
  const [data, setData] = useState<CommunityApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch('/api/community');
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        }
        const json = (await res.json()) as CommunityApiResponse;
        if (!cancelled) {
          setData(json);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error('Unknown error'));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  return { data, isLoading, error };
}
