import { useEffect, useMemo, useRef } from 'react';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Coords, FocusRequest } from '../types/location';

interface MapViewProps {
  herLocation: Coords;
  myLocation: Coords | null;
  focusRequest: FocusRequest | null;
  herName: string;
}

function buildHerIcon(name: string) {
  const initial = name.trim().charAt(0).toUpperCase() || '•';
  return L.divIcon({
    className: 'marker-her',
    html: `
      <span class="marker-her__ring marker-her__ring--outer"></span>
      <span class="marker-her__ring marker-her__ring--inner"></span>
      <span class="marker-her__avatar">${initial}</span>
    `,
    iconSize: [64, 64],
    iconAnchor: [32, 32],
  });
}

// Estático: nunca depende de props/estado, então não precisa ser recriado.
const myIcon = L.divIcon({
  className: 'marker-me',
  html: `<span class="marker-me__halo"></span><span class="marker-me__dot"></span>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

/**
 * Centraliza o mapa SÓ na primeira carga, e responde aos cliques de
 * "ver onde ela está" / "ver onde eu estou".
 *
 * Importante: depois do primeiro `setView`, o mapa NUNCA mais se move
 * automaticamente sozinho — só quando o usuário aperta um dos botões.
 * As coordenadas mais recentes ficam guardadas em refs (não como
 * dependência do efeito de foco) justamente pra evitar que uma atualização
 * de localização no meio de um zoom/pan manual "puxe" o mapa de volta e
 * brigue com o gesto do usuário.
 */
function FlyController({ herLocation, myLocation, focusRequest }: Omit<MapViewProps, 'herName'>) {
  const map = useMap();
  const hasCentered = useRef(false);
  const herLocationRef = useRef(herLocation);
  const myLocationRef = useRef(myLocation);

  herLocationRef.current = herLocation;
  myLocationRef.current = myLocation;

  useEffect(() => {
    if (hasCentered.current) return;
    map.setView([herLocation.lat, herLocation.lng], 15);
    hasCentered.current = true;
    // Só roda de fato uma vez (guard do hasCentered); não precisa reagir a
    // updates seguintes de herLocation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  useEffect(() => {
    if (!focusRequest) return;
    const target = focusRequest.target === 'her' ? herLocationRef.current : myLocationRef.current;
    if (target) {
      map.flyTo([target.lat, target.lng], 16, { duration: 1.1 });
    }
    // Propositalmente sem herLocation/myLocation aqui — só queremos reagir
    // a um clique novo (focusRequest.id mudando), lendo a posição mais
    // recente via ref no momento do clique.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusRequest, map]);

  return null;
}

/**
 * Garante que o mapa preencha o container corretamente em qualquer tamanho de tela.
 * O Leaflet calcula o tamanho do mapa no momento em que é montado — se o layout
 * ainda estiver assentando (ex: troca de orientação, barra do navegador
 * aparecendo/escondendo no mobile, resize de janela no desktop), ele pode achar
 * que o container é menor do que realmente é. invalidateSize() recalcula isso.
 */
function ResizeController() {
  const map = useMap();

  useEffect(() => {
    const handleResize = () => map.invalidateSize();

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    // Garante o tamanho certo logo após o primeiro paint, caso o layout
    // ainda não tivesse assentado no momento exato em que o Leaflet montou.
    const settleTimeout = window.setTimeout(handleResize, 200);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      window.clearTimeout(settleTimeout);
    };
  }, [map]);

  return null;
}

export function MapView({ herLocation, myLocation, focusRequest, herName }: MapViewProps) {
  // Memoizado: sem isso, o ícone (e o marcador inteiro) seria recriado do
  // zero em TODA renderização do App — inclusive no tick de 1s do relógio
  // "atualizado há Xs" — fazendo a animação de pulso reiniciar sem parar e
  // o marcador "piscar"/sumir por um instante, especialmente perceptível
  // durante um zoom.
  const herIcon = useMemo(() => buildHerIcon(herName), [herName]);

  return (
    <MapContainer
      center={[herLocation.lat, herLocation.lng]}
      zoom={15}
      zoomControl={false}
      attributionControl
      className="map-canvas"
      style={{ width: '100%', height: '100%' }}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        maxZoom={19}
      />
      <Marker position={[herLocation.lat, herLocation.lng]} icon={herIcon} />
      {myLocation && <Marker position={[myLocation.lat, myLocation.lng]} icon={myIcon} />}
      <FlyController herLocation={herLocation} myLocation={myLocation} focusRequest={focusRequest} />
      <ResizeController />
    </MapContainer>
  );
}