import { useState, useEffect, useCallback } from 'react';

// Used in useBus
function getCrowdLevel(b) {
  const pct = (b.currentPassengers / b.totalSeats) * 100;
  if (pct < 40) return 'low';
  if (pct < 75) return 'medium';
  return 'full';
}

const API = '/api';
const WS_URL = `${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}/ws`;

export function useBuses() {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [recentEvents, setRecentEvents] = useState([]);

  const fetchBuses = useCallback(async () => {
    try {
      const res = await fetch(`${API}/buses`);
      if (!res.ok) throw new Error('Failed to fetch buses');
      const data = await res.json();
      setBuses(data);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBuses();
  }, [fetchBuses]);

  useEffect(() => {
    let ws;
    try {
      ws = new WebSocket(WS_URL);
      ws.onopen = () => setWsConnected(true);
      ws.onclose = () => setWsConnected(false);
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'buses' && Array.isArray(msg.data)) {
            const withCrowd = msg.data.map((b) => ({
              ...b,
              availableSeats: b.totalSeats - b.currentPassengers,
              crowdLevel: getCrowdLevel(b),
            }));
            setBuses(withCrowd);
          }
          if (msg.type === 'events' && Array.isArray(msg.data)) {
            const withTime = msg.data.map((e) => ({ ...e, at: Date.now() }));
            setRecentEvents((prev) => [...withTime, ...prev].slice(0, 30));
          }
        } catch (_) { }
      };
    } catch (_) { }
    return () => {
      if (ws?.readyState === WebSocket.OPEN) ws.close();
    };
  }, []);

  const tapIn = useCallback(async (busId) => {
    const res = await fetch(`${API}/buses/${busId}/tap-in`, { method: 'POST' });
    const data = await res.json();
    if (data.bus) setBuses((prev) => prev.map((b) => (b.id === busId ? { ...data.bus } : b)));
    return data;
  }, []);

  const tapOut = useCallback(async (busId) => {
    const res = await fetch(`${API}/buses/${busId}/tap-out`, { method: 'POST' });
    const data = await res.json();
    if (data.bus) setBuses((prev) => prev.map((b) => (b.id === busId ? { ...data.bus } : b)));
    return data;
  }, []);

  return { buses, loading, error, wsConnected, recentEvents, refetch: fetchBuses, tapIn, tapOut };
}

export function useBus(busId) {
  const [bus, setBus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBus = useCallback(async () => {
    if (!busId) return;
    try {
      const r = await fetch(`/api/buses/${busId}`);
      const data = await r.json();
      setBus(data);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [busId]);

  useEffect(() => {
    if (!busId) return;
    let cancelled = false;
    fetch(`/api/buses/${busId}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setBus(data);
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [busId]);

  // Real-time: poll so this page updates when another tab/device taps
  useEffect(() => {
    if (!busId) return;
    const id = setInterval(fetchBus, 2500);
    return () => clearInterval(id);
  }, [busId, fetchBus]);

  const tapIn = async () => {
    const res = await fetch(`/api/buses/${busId}/tap-in`, { method: 'POST' });
    const data = await res.json();
    if (data.bus) setBus(data.bus);
    return data;
  };

  const tapOut = async () => {
    const res = await fetch(`/api/buses/${busId}/tap-out`, { method: 'POST' });
    const data = await res.json();
    if (data.bus) setBus(data.bus);
    return data;
  };

  return { bus, loading, error, tapIn, tapOut };
}
