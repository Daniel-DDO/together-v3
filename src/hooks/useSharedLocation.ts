import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchSharedLocation, LocationShareError } from '../api/LocationSharing';
import type { SharedLocationState } from '../types/location';

const POLL_INTERVAL_MS = 30_000;

/**
 * Busca a localização compartilhada e repete a cada 30s (polling simples,
 * sem WebSocket/SSE). Para de tentar definitivamente em erro terminal
 * (link inválido/expirado) e continua tentando em falhas passageiras de rede.
 */
export function useSharedLocation(token: string | undefined): SharedLocationState {
  const [state, setState] = useState<SharedLocationState>({
    status: 'loading',
    data: null,
    errorMessage: null,
  });

  const timerRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const poll = useCallback(async () => {
    if (!token) {
      setState({
        status: 'terminal-error',
        data: null,
        errorMessage: 'Link inválido: nenhum código de compartilhamento foi informado.',
      });
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const data = await fetchSharedLocation(token, controller.signal);
      setState({ status: 'success', data, errorMessage: null });
      timerRef.current = window.setTimeout(poll, POLL_INTERVAL_MS);
    } catch (err) {
      if (controller.signal.aborted) return;

      if (err instanceof LocationShareError && err.terminal) {
        setState({ status: 'terminal-error', data: null, errorMessage: err.message });
        return; // não reagenda — erro definitivo
      }

      setState((prev) => ({
        status: 'transient-error',
        data: prev.data,
        errorMessage: 'Conexão instável. Tentando de novo...',
      }));
      timerRef.current = window.setTimeout(poll, POLL_INTERVAL_MS);
    }
  }, [token]);

  useEffect(() => {
    setState({ status: 'loading', data: null, errorMessage: null });
    poll();

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      abortRef.current?.abort();
    };
  }, [poll]);

  return state;
}