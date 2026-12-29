import { useCallback, useEffect, useState } from 'react';
import { fetchHealth, type HealthResponse } from '../services/health';

export type HealthState =
  | { kind: 'loading' }
  | { kind: 'ready'; httpStatus: number; data: HealthResponse }
  | { kind: 'error'; message: string };

export function useHealth() {
  const [state, setState] = useState<HealthState>({ kind: 'loading' });

  const refresh = useCallback(async (signal?: AbortSignal) => {
    setState({ kind: 'loading' });
    try {
      const result = await fetchHealth(signal);
      setState({
        kind: 'ready',
        httpStatus: result.httpStatus,
        data: result.data,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to reach the backend health endpoint.';
      setState({ kind: 'error', message });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    return () => controller.abort();
  }, [refresh]);

  return { state, refresh };
}
