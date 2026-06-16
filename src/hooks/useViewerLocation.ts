import { useCallback, useState } from 'react';
import type { ViewerLocationState } from '../types/location';

/**
 * Localização de QUEM ESTÁ ACESSANDO o link (não a pessoa que compartilhou).
 * Usa a Geolocation API do navegador — só é solicitada quando a pessoa
 * toca no botão correspondente, nunca automaticamente.
 */
export function useViewerLocation() {
  const [state, setState] = useState<ViewerLocationState>({ status: 'idle', coords: null });

  const requestLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setState({ status: 'unsupported', coords: null });
      return;
    }

    setState((prev) => ({ ...prev, status: 'locating' }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          status: 'granted',
          coords: { lat: position.coords.latitude, lng: position.coords.longitude },
        });
      },
      () => {
        setState({ status: 'denied', coords: null });
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 15_000 },
    );
  }, []);

  return { ...state, requestLocation };
}