import { useCallback, useEffect, useState } from 'react';
import { getJson } from './client.js';

/**
 * Pide `path` al proxy. Cancela la petición anterior y nunca devuelve datos
 * que no correspondan a la ruta actual.
 */
export function useApi(path) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const requestId = `${attempt} ${path}`;

  useEffect(() => {
    const controller = new AbortController();
    const settle = (outcome) => {
      if (!controller.signal.aborted) setResult({ requestId, ...outcome });
    };
    getJson(path, { signal: controller.signal }).then(
      (data) => settle({ data }),
      (error) => settle({ error }),
    );
    return () => controller.abort();
  }, [path, requestId]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const current = result?.requestId === requestId ? result : null;

  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: current === null,
    retry,
  };
}
