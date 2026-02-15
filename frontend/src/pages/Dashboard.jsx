import { Link, useNavigate } from 'react-router-dom';
import { useBuses } from '../hooks/useBuses';
import CrowdBadge from '../components/CrowdBadge';
import './Dashboard.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const { buses, loading, error, wsConnected } = useBuses();

  if (loading) return <div className="dashboard-msg">Loading buses…</div>;
  if (error) return <div className="dashboard-error">Error: {error}. Is the backend running on port 4000?</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-top">
        <h1 className="dashboard-title">Live bus availability</h1>
        <span className={`dashboard-live ${wsConnected ? 'connected' : ''}`}>
          {wsConnected ? 'Live' : 'Connecting…'}
        </span>
      </div>
      <p className="dashboard-subtitle">
        See real-time seat counts. Tap a bus to simulate <strong>Hafilat card</strong> tap-in or tap-out.
        Or open the <Link to="/map">map</Link> to see buses and stops, then tap to board or alight.
      </p>
      <div className="dashboard-grid">
        {buses.map((bus) => (
          <div key={bus.id} className="dashboard-card" role="button" tabIndex={0} onClick={() => navigate(`/bus/${bus.id}`)} onKeyDown={(e) => e.key === 'Enter' && navigate(`/bus/${bus.id}`)}>
            <div className="dashboard-card-icon" aria-hidden>🚍</div>
            <div className="dashboard-card-body">
              <div className="dashboard-card-top">
                <span className="dashboard-card-bus-id">{bus.id}</span>
                <CrowdBadge crowdLevel={bus.crowdLevel} />
              </div>
              <div className="dashboard-card-route">{bus.routeName}</div>
              <div className="dashboard-card-seats">
                <span className="dashboard-card-seat-num">{bus.totalSeats - bus.currentPassengers}</span>
                <span className="dashboard-card-seat-label">seats free</span>
                <span className="dashboard-card-seat-muted">{bus.currentPassengers}/{bus.totalSeats} on board</span>
              </div>
              <div className="dashboard-card-stop">
                At <strong>{bus.currentStopName}</strong> → {bus.nextStopName}
              </div>
              <button type="button" className="dashboard-card-map-link" onClick={(e) => { e.stopPropagation(); navigate('/map'); }}>
                View on map →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
