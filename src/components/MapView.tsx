import { useEffect, useRef } from 'react';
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

const myIcon = L.divIcon({
  className: 'marker-me',
  html: `<span class="marker-me__halo"></span><span class="marker-me__dot"></span>`,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

/** Centraliza o mapa na primeira carga e responde aos cliques de "focar nela / focar em mim". */
function FlyController({ herLocation, myLocation, focusRequest }: Omit<MapViewProps, 'herName'>) {
  const map = useMap();
  const hasCentered = useRef(false);

  useEffect(() => {
    if (!hasCentered.current) {
      map.setView([herLocation.lat, herLocation.lng], 15);
      hasCentered.current = true;
    } else {
      map.panTo([herLocation.lat, herLocation.lng], { animate: true });
    }
  }, [herLocation, map]);

  useEffect(() => {
    if (!focusRequest) return;
    const target = focusRequest.target === 'her' ? herLocation : myLocation;
    if (target) {
      map.flyTo([target.lat, target.lng], 16, { duration: 1.1 });
    }
  }, [focusRequest, herLocation, myLocation, map]);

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
      <Marker position={[herLocation.lat, herLocation.lng]} icon={buildHerIcon(herName)} />
      {myLocation && <Marker position={[myLocation.lat, myLocation.lng]} icon={myIcon} />}
      <FlyController herLocation={herLocation} myLocation={myLocation} focusRequest={focusRequest} />
      <ResizeController />
    </MapContainer>
  );
}