import { useCallback, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPinOff, WifiOff } from 'lucide-react';
import { Header } from './components/Header';
import { MapView } from './components/MapView';
import { ActionButtons } from './components/ActionButtons';
import { LoadingScreen } from './components/LoadingScreen';
import { ExpiredScreen } from './components/ExpiredScreen';
import { useSharedLocation } from './hooks/useSharedLocation';
import { useViewerLocation } from './hooks/useViewerLocation';
import { useRelativeTime } from './hooks/useRelativeTime';
import type { FocusRequest } from './types/location';
import './App.css';

const FALLBACK_NAME = 'Ela';

export default function App() {
  const { token } = useParams<{ token: string }>();
  const { status, data, errorMessage } = useSharedLocation(token);
  const viewer = useViewerLocation();
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null);

  const herName = data?.nome ?? FALLBACK_NAME;
  const updatedLabel = useRelativeTime(data?.atualizadoEm);

  const handleFocusHer = useCallback(() => {
    setFocusRequest({ target: 'her', id: Date.now() });
  }, []);

  const handleFocusMe = useCallback(() => {
    // Sempre pede uma posição nova (mesmo se já tinha sido concedida antes),
    // já que a ideia aqui é "tempo real" — não vale a pena reaproveitar uma
    // coordenada antiga de minutos atrás.
    viewer.requestLocation();
    setFocusRequest({ target: 'me', id: Date.now() });
  }, [viewer]);

  const locationErrorMessage =
    viewer.status === 'denied'
      ? 'Não conseguimos acessar sua localização. Verifique as permissões do navegador.'
      : viewer.status === 'unsupported'
        ? 'Seu navegador não tem suporte a geolocalização.'
        : null;

  // Memoizado por valor (não só por existência de `data`): sem isso, esse
  // objeto seria recriado a cada render do App — e o App re-renderiza a
  // cada 1s por causa do relógio "atualizado há Xs" — fazendo o marcador
  // dela e o efeito de centralização do mapa disparar sem necessidade.
  const herCoords = useMemo(
    () => (data ? { lat: data.latitude, lng: data.longitude } : null),
    [data?.latitude, data?.longitude],
  );

  if (status === 'terminal-error') {
    return (
      <ExpiredScreen
        message={errorMessage ?? 'O compartilhamento foi encerrado ou o link expirou.'}
      />
    );
  }

  if (!data || !herCoords) {
    return <LoadingScreen />;
  }

  return (
    <div className="share-screen">
      <MapView
        herLocation={herCoords}
        myLocation={viewer.coords}
        focusRequest={focusRequest}
        herName={herName}
      />

      <Header herName={herName} />

      <div className="toast-stack">
        <AnimatePresence>
          {status === 'transient-error' && (
            <motion.div
              key="connection-toast"
              className="toast"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
            >
              <WifiOff size={14} strokeWidth={2.4} aria-hidden="true" />
              Reconectando...
            </motion.div>
          )}
          {locationErrorMessage && (
            <motion.div
              key="location-toast"
              className="toast"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
            >
              <MapPinOff size={14} strokeWidth={2.4} aria-hidden="true" />
              {locationErrorMessage}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.div
        className="update-chip"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.35 }}
      >
        <span className="update-chip__dot" aria-hidden="true" />
        Atualizado {updatedLabel || 'agora'}
      </motion.div>

      <ActionButtons
        onFocusHer={handleFocusHer}
        onFocusMe={handleFocusMe}
        myLocationStatus={viewer.status}
      />
    </div>
  );
}