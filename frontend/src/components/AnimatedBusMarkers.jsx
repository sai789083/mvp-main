import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';

const DURATION_MS = 1500;

function getBusIcon(bus) {
  const color = bus.crowdLevel === 'low' ? '#059669' : bus.crowdLevel === 'medium' ? '#d97706' : '#dc2626';
  const num = bus.id.replace('BUS-', '');
  return L.divIcon({
    className: 'animated-bus-marker',
    html: `
      <div class="bus-3d-wrap" style="--bus-color:${color}">
        <div class="bus-3d-body">
          <svg viewBox="0 0 40 24" width="40" height="24">
            <defs>
              <linearGradient id="bus-grad-${num}" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color:${color};stop-opacity:1" />
                <stop offset="100%" style="stop-color:${color};stop-opacity:0.75" />
              </linearGradient>
            </defs>
            <rect x="2" y="6" width="32" height="14" rx="3" fill="url(#bus-grad-${num})" stroke="#fff" stroke-width="1.5"/>
            <circle cx="8" cy="18" r="2.5" fill="#333"/>
            <circle cx="28" cy="18" r="2.5" fill="#333"/>
            <rect x="28" y="8" width="4" height="6" rx="1" fill="rgba(255,255,255,0.9)"/>
            <text x="20" y="14" text-anchor="middle" fill="#fff" font-size="8" font-weight="700">${num}</text>
          </svg>
        </div>
      </div>
    `,
    iconSize: [44, 32],
    iconAnchor: [22, 16],
  });
}

function animateMarker(marker, from, to, duration, onDone) {
  const start = performance.now();
  const startLat = from.lat;
  const startLng = from.lng;
  const dLat = to.lat - startLat;
  const dLng = to.lng - startLng;

  function step(now) {
    const elapsed = now - start;
    const t = Math.min(elapsed / duration, 1);
    const eased = 1 - (1 - t) * (1 - t); // easeOutQuad
    const lat = startLat + dLat * eased;
    const lng = startLng + dLng * eased;
    marker.setLatLng([lat, lng]);
    if (t < 1) requestAnimationFrame(step);
    else onDone?.();
  }
  requestAnimationFrame(step);
}

export default function AnimatedBusMarkers({ buses, onSelect }) {
  const map = useMap();
  const markersRef = useRef({});
  const prevPosRef = useRef({});

  useEffect(() => {
    if (!map || !buses.length) return;
    const markers = markersRef.current;
    const prevPos = prevPosRef.current;

    buses.forEach((bus) => {
      const id = bus.id;
      const lat = bus.lat;
      const lng = bus.lng;
      const key = `${lat.toFixed(5)}-${lng.toFixed(5)}`;

      if (!markers[id]) {
        const icon = getBusIcon(bus);
        const marker = L.marker([lat, lng], { icon })
          .addTo(map)
          .on('click', () => onSelect(bus));
        const popupContent = `
          <div class="map-popup">
            <strong>${bus.id}</strong> · ${bus.routeName}
            <div class="map-popup-seats">${bus.totalSeats - bus.currentPassengers} seats free</div>
            <div class="map-popup-stop">At ${bus.currentStopName} → ${bus.nextStopName}</div>
            <button type="button" class="map-popup-btn">Tap In / Out</button>
          </div>
        `;
        marker.bindPopup(popupContent);
        marker.on('popupopen', () => {
          marker.getPopup().getElement()?.querySelector('.map-popup-btn')?.addEventListener('click', () => onSelect(bus));
        });
        marker._busId = id;
        markers[id] = marker;
        prevPos[id] = { lat, lng };
      } else {
        const marker = markers[id];
        marker.setIcon(getBusIcon(bus));
        const prev = prevPos[id];
        const same = prev && prev.lat === lat && prev.lng === lng;
        if (!same) {
          const from = prev ? { lat: prev.lat, lng: prev.lng } : marker.getLatLng();
          animateMarker(marker, from, { lat, lng }, DURATION_MS);
          prevPos[id] = { lat, lng };
        }
      }
    });

    Object.keys(markers).forEach((id) => {
      if (!buses.some((b) => b.id === id)) {
        map.removeLayer(markers[id]);
        delete markers[id];
        delete prevPos[id];
      }
    });
  }, [map, buses, onSelect]);

  useEffect(() => {
    return () => {
      Object.values(markersRef.current).forEach((m) => {
        if (map && m._busId) map.removeLayer(m);
      });
      markersRef.current = {};
      prevPosRef.current = {};
    };
  }, [map]);

  return null;
}
