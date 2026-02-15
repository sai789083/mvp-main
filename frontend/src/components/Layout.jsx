import { Link, useLocation } from 'react-router-dom';
import './Layout.css';

export default function Layout({ children }) {
  const loc = useLocation();
  return (
    <div className="layout">
      <header className="layout-header">
        <Link to="/" className="layout-logo">
          <span className="layout-logo-icon">🚍</span>
          <span className="layout-logo-text">Smart Bus</span>
          <span className="layout-logo-badge">Abu Dhabi</span>
        </Link>
        <nav className="layout-nav">
          <Link
            to="/"
            className={`layout-nav-link ${loc.pathname === '/' ? 'active' : ''}`}
          >
            Live Buses
          </Link>
          <Link
            to="/map"
            className={`layout-nav-link ${loc.pathname === '/map' ? 'active' : ''}`}
          >
            Map
          </Link>
          <Link
            to="/routes"
            className={`layout-nav-link ${loc.pathname === '/routes' ? 'active' : ''}`}
          >
            Routes
          </Link>
        </nav>
      </header>
      <main className={loc.pathname === '/map' ? 'layout-main layout-main-map' : 'layout-main'}>
        {children}
      </main>
    </div>
  );
}
