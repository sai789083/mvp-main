import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import BusDetail from './pages/BusDetail';
import RoutesPage from './pages/RoutesPage';
import MapPage from './pages/MapPage';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/bus/:busId" element={<BusDetail />} />
          <Route path="/routes" element={<RoutesPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
