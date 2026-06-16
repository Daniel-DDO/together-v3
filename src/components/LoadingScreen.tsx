export function LoadingScreen() {
  return (
    <div className="status-screen status-screen--loading">
      <div className="map-skeleton">
        <span className="map-skeleton__sweep" />
        <span className="map-skeleton__pin" />
      </div>
      <p className="status-screen__label">Carregando a localização compartilhada...</p>
    </div>
  );
}