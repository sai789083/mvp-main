import { useState, useEffect } from 'react';

export default function RoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/routes')
      .then((r) => r.json())
      .then(setRoutes)
      .catch(() => setRoutes([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={styles.msg}>Loading routes…</div>;

  return (
    <div>
      <h1 style={styles.title}>Bus routes</h1>
      <p style={styles.subtitle}>Simulated Abu Dhabi–style routes (DARB-inspired).</p>
      <div style={styles.list}>
        {routes.map((route) => (
          <div key={route.id} style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={styles.routeId}>{route.id}</span>
            </div>
            <div style={styles.routeName}>{route.name}</div>
            <div style={styles.stops}>
              {route.stops?.map((stop, i) => (
                <span key={i}>
                  {stop}
                  {i < (route.stops?.length ?? 0) - 1 && ' → '}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  title: { margin: '0 0 8px' },
  subtitle: { color: 'var(--text-muted)', marginBottom: 24, fontSize: '0.9rem' },
  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  card: {
    background: 'var(--surface)',
    border: '1px solid var(--surface2)',
    borderRadius: 'var(--radius)',
    padding: 16,
  },
  cardHeader: { marginBottom: 6 },
  routeId: { fontWeight: 700, color: 'var(--accent)' },
  routeName: { fontWeight: 600, marginBottom: 8 },
  stops: { fontSize: '0.9rem', color: 'var(--text-muted)' },
  msg: { padding: 40, textAlign: 'center' },
};
