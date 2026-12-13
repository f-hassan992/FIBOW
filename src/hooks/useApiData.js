// src/hooks/useApiData.js
// Custom hook: runs an async API function and tracks loading, data and error

import { useState, useEffect, useCallback } from 'react';
import { getErrorMessage } from '../services/spoonacular';

/**
 * @param {Function} fetchFn - async function that returns data (e.g. () => searchRecipes(...))
 * @param {Array} deps - the hook re-runs the request when these values change
 * @returns {{ data: any, loading: boolean, error: string|null, refetch: Function }}
 */
export default function useApiData(fetchFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load the data (async/await keeps the UI responsive while waiting)
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  // Run automatically when the screen opens or deps change
  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, refetch: load };
}