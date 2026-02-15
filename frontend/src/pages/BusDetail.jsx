import { useParams, Link } from 'react-router-dom';
import { useState } from 'react';
import { useBus } from '../hooks/useBuses';
import CrowdBadge from '../components/CrowdBadge';

export default function BusDetail() {
  const { busId } = useParams();
  const { bus, loading, error, tapIn, tapOut } = useBus(busId);
  const [action, setAction] = useState(null);
  const [message, setMessage] = useState(null);

  const handleTapIn = async () => {
    setAction('tap-in');
    setMessage(null);
    try {
      const data = await tapIn();
      if (data.error) setMessage(data.error);
      else setMessage('Tap-in recorded. One more passenger on board.');
    } catch (e) {
      setMessage('Request failed.');
    }
    setAction(null);
  };

  const handleTapOut = async () => {
    setAction('tap-out');
    setMessage(null);
    try {
      const data = await tapOut();
      if (data.error) setMessage(data.error);
      else setMessage('Tap-out recorded. One passenger alighted.');
    } catch (e) {
      setMessage('Request failed.');
    }
    setAction(null);
  };

  if (loading) return <div style={styles.msg}>Loading…</div>;
  if (error || !bus) return <div style={styles.error}>Bus not found. <Link to="/">Back to list</Link></div>;

  const available = bus.totalSeats - bus.currentPassengers;
  const pct = Math.round((bus.currentPassengers / bus.totalSeats) * 100);

  return (
    <div>
      <Link to="/" style={styles.back}>← All buses</Link>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>{bus.id}</h1>
          <p style={styles.routeName}>{bus.routeName}</p>
        </div>
        <CrowdBadge crowdLevel={bus.crowdLevel} />
      </div>

      <div style={styles.seatCard}>
        <div style={styles.seatBig}>{available}</div>
        <div style={styles.seatLabel}>seats available</div>
        <div style={styles.barWrap}>
          <div style={styles.barBg}>
            <div style={{ ...styles.barFill, width: `${pct}%`, background: pct >= 75 ? 'var(--red)' : pct >= 40 ? 'var(--yellow)' : 'var(--green)' }} />
          </div>
          <div style={styles.barLegend}>{bus.currentPassengers} / {bus.totalSeats} passengers ({pct}%)</div>
        </div>
      </div>

      <div style={styles.location}>
        <strong>Current stop:</strong> {bus.currentStopName}<br />
        <strong>Next:</strong> {bus.nextStopName}
      </div>

      <div style={styles.simSection}>
        <h2 style={styles.simTitle}>Simulate Hafilat card tap</h2>
        <p style={styles.simDesc}>Use these buttons to simulate passengers boarding or alighting. The app and other devices update in real time.</p>
        <div style={styles.buttons}>
          <button
            style={{ ...styles.btn, ...styles.btnIn }}
            onClick={handleTapIn}
            disabled={action !== null || available <= 0}
          >
            {action === 'tap-in' ? '…' : 'Tap In (Board)'}
          </button>
          <button
            style={{ ...styles.btn, ...styles.btnOut }}
            onClick={handleTapOut}
            disabled={action !== null || bus.currentPassengers <= 0}
          >
            {action === 'tap-out' ? '…' : 'Tap Out (Alight)'}
          </button>
        </div>
        {message && <p style={styles.feedback}>{message}</p>}
      </div>
    </div>
  );
}

const styles = {
  back: { color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 16, display: 'inline-block' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 },
  title: { margin: 0, fontSize: '1.75rem' },
  routeName: { margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.95rem' },
  seatCard: {
    background: 'var(--surface)',
    border: '1px solid var(--surface2)',
    borderRadius: 'var(--radius)',
    padding: 24,
    marginBottom: 24,
    textAlign: 'center',
  },
  seatBig: { fontSize: '3rem', fontWeight: 700, color: 'var(--accent)' },
  seatLabel: { color: 'var(--text-muted)', marginTop: 4 },
  barWrap: { marginTop: 16, maxWidth: 320, marginLeft: 'auto', marginRight: 'auto' },
  barBg: { height: 10, background: 'var(--surface2)', borderRadius: 5, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 5, transition: 'width 0.3s' },
  barLegend: { fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 6 },
  location: { background: 'var(--surface)', border: '1px solid var(--surface2)', borderRadius: 'var(--radius)', padding: 16, marginBottom: 24, fontSize: '0.9rem' },
  simSection: { marginTop: 32 },
  simTitle: { margin: '0 0 8px', fontSize: '1.1rem' },
  simDesc: { color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 16 },
  buttons: { display: 'flex', gap: 12, flexWrap: 'wrap' },
  btn: { padding: '12px 24px', borderRadius: 8, fontWeight: 600, border: 'none', fontSize: '1rem' },
  btnIn: { background: 'var(--green)', color: '#fff' },
  btnOut: { background: 'var(--surface2)', color: 'var(--text)' },
  feedback: { marginTop: 12, color: 'var(--text-muted)', fontSize: '0.9rem' },
  msg: { padding: 40, textAlign: 'center' },
  error: { color: 'var(--red)', padding: 20 },
};
