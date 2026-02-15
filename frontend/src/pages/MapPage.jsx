import { useState, useEffect, useMemo, useRef } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useBuses } from '../hooks/useBuses';
import CrowdBadge from '../components/CrowdBadge';
import AnimatedBusMarkers from '../components/AnimatedBusMarkers';
import './MapPage.css';

const ABU_DHABI_CENTER = [24.478, 54.357];

function StopMarker({ stop }) {
  const icon = L.divIcon({
    className: 'stop-marker',
    html: '<div class="stop-marker-inner"></div>',
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
  return (
    <Marker position={[stop.lat, stop.lng]} icon={icon}>
      <Popup>{stop.name}</Popup>
    </Marker>
  );
}

function FitBounds({ buses, stops }) {
  const map = useMap();
  const fitted = useRef(false);
  useEffect(() => {
    if (fitted.current || (!buses.length && !stops.length)) return;
    const all = [
      ...buses.map((b) => [b.lat, b.lng]),
      ...stops.map((s) => [s.lat, s.lng]),
    ];
    if (all.length) {
      map.fitBounds(all, { padding: [60, 60], maxZoom: 12 });
      fitted.current = true;
    }
  }, [map, buses, stops]);
  return null;
}

function ZoomToStop({ selectedStop, stops }) {
  const map = useMap();
  useEffect(() => {
    if (!selectedStop || !stops.length) return;
    const stop = stops.find((s) => s.name === selectedStop);
    if (stop) map.flyTo([stop.lat, stop.lng], 16, { duration: 0.8 });
  }, [map, selectedStop, stops]);
  return null;
}

export default function MapPage() {
  const { buses, tapIn, tapOut, wsConnected, recentEvents } = useBuses();
  const [stops, setStops] = useState([]);
  const [routeGeometry, setRouteGeometry] = useState([]);
  const [selectedStop, setSelectedStop] = useState('');
  const [selectedBus, setSelectedBus] = useState(null);
  const [tapMessage, setTapMessage] = useState(null);
  const prevStopRef = useRef({});
  const [arrivalHighlight, setArrivalHighlight] = useState(false);

  useEffect(() => {
    fetch('/api/stops')
      .then((r) => r.json())
      .then(setStops)
      .catch(() => setStops([]));
  }, []);

  useEffect(() => {
    fetch('/api/routes/geometry')
      .then((r) => r.json())
      .then(setRouteGeometry)
      .catch(() => setRouteGeometry([]));
  }, []);

  const busesAtStop = useMemo(() => {
    if (!selectedStop) return buses;
    return buses.filter((b) => b.currentStopName === selectedStop);
  }, [buses, selectedStop]);

  const handleTapIn = async () => {
    if (!selectedBus) return;
    setTapMessage(null);
    const data = await tapIn(selectedBus.id);
    if (data.error) setTapMessage(data.error);
    else setTapMessage('✓ Tapped in. You boarded ' + selectedBus.id);
  };

  const handleTapOut = async () => {
    if (!selectedBus) return;
    setTapMessage(null);
    const data = await tapOut(selectedBus.id);
    if (data.error) setTapMessage(data.error);
    else setTapMessage('✓ Tapped out. You alighted from ' + selectedBus.id);
  };

  const sheetBus = selectedBus ? (buses.find((b) => b.id === selectedBus.id) || selectedBus) : null;
  const available = sheetBus ? sheetBus.totalSeats - sheetBus.currentPassengers : 0;
  const isFull = sheetBus && sheetBus.currentPassengers >= sheetBus.totalSeats;

  // Highlight "arrived" when selected bus's current stop changes
  useEffect(() => {
    if (!sheetBus) return;
    const prev = prevStopRef.current[sheetBus.id];
    if (prev !== undefined && prev !== sheetBus.currentStopName) {
      setArrivalHighlight(true);
      const t = setTimeout(() => setArrivalHighlight(false), 1200);
      return () => clearTimeout(t);
    }
    prevStopRef.current[sheetBus.id] = sheetBus.currentStopName;
  }, [sheetBus?.id, sheetBus?.currentStopName]);

  return (
    <div className={`map-page ${sheetBus ? 'has-sheet-open' : ''}`}>
      <div className="map-float-card">
        <span className="map-live-dot" data-connected={wsConnected} />
        <label className="map-you-at">
          You are at
          <select
            value={selectedStop}
            onChange={(e) => setSelectedStop(e.target.value)}
          >
            <option value="">All stops</option>
            {stops.map((s) => (
              <option key={s.name} value={s.name}>{s.name}</option>
            ))}
          </select>
        </label>
        {selectedStop && (
          <div className="map-at-stop-info">
            {busesAtStop.length} bus{busesAtStop.length !== 1 ? 'es' : ''} at this stop
          </div>
        )}
      </div>

      <MapContainer
        center={ABU_DHABI_CENTER}
        zoom={12}
        className="map-container"
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png"
        />
        <FitBounds buses={buses} stops={stops} />
        <ZoomToStop selectedStop={selectedStop} stops={stops} />
        {routeGeometry.map((route) => (
          <Polyline
            key={route.routeId}
            positions={route.path.map((p) => [p[0], p[1]])}
            pathOptions={{ color: '#6d28d9', weight: 5, opacity: 0.55 }}
          />
        ))}
        {stops.map((stop) => (
          <StopMarker key={stop.name} stop={stop} />
        ))}
        <AnimatedBusMarkers buses={buses} onSelect={setSelectedBus} />
      </MapContainer>

      {recentEvents.length > 0 && (
        <div className="map-events-ticker">
          <div className="map-events-ticker-inner">
            {recentEvents.slice(0, 5).map((ev, i) => (
              <div key={`${ev.busId}-${ev.stop}-${ev.at}-${i}`} className="map-event-pill">
                <span className="event-dot" />
                <span className="bus-id">{ev.busId}</span>
                <span>arrived at {ev.stop}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {sheetBus && (
        <div className="map-bottom-sheet">
          <button type="button" className="map-sheet-close" onClick={() => { setSelectedBus(null); setTapMessage(null); }} aria-label="Close">×</button>
          <div className="map-sheet-header">
            <span className="map-sheet-bus-id">{sheetBus.id}</span>
            <CrowdBadge crowdLevel={sheetBus.crowdLevel} />
          </div>
          <div className="map-sheet-route">{sheetBus.routeName}</div>
          <div className={`map-sheet-stop ${arrivalHighlight ? 'map-sheet-stop-update' : ''}`}>
            <span className="map-sheet-stop-label">Now at</span> <strong>{sheetBus.currentStopName}</strong>
            <span className="map-sheet-stop-next"> → next: {sheetBus.nextStopName}</span>
          </div>
          <div className="map-sheet-seats">
            <span className="map-sheet-seats-num">{available}</span> seats available
            <span className="map-sheet-seats-muted"> ({sheetBus.currentPassengers}/{sheetBus.totalSeats} on board)</span>
          </div>
          <p className="map-sheet-hint">Simulate Hafilat card: tap when boarding or alighting.</p>
          <div className="map-sheet-actions">
            <button
              type="button"
              className="map-sheet-btn map-sheet-btn-in"
              onClick={handleTapIn}
              disabled={isFull}
            >
              Tap In (Board)
            </button>
            <button
              type="button"
              className="map-sheet-btn map-sheet-btn-out"
              onClick={handleTapOut}
              disabled={sheetBus.currentPassengers <= 0}
            >
              Tap Out (Alight)
            </button>
          </div>
          {tapMessage && <p className="map-sheet-feedback">{tapMessage}</p>}
        </div>
      )}
    </div>
  );
}
