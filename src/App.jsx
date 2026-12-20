import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { DevBreakdownsPage } from './pages/DevBreakdownsPage';
import { PortfolioServicePage } from './pages/PortfolioServicePage';
import { AdminPage } from './pages/AdminPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <DataProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/dev-breakdowns" element={<DevBreakdownsPage />} />
            <Route path="/portfolio-service" element={<PortfolioServicePage />} />
            <Route path="/admin" element={<AdminPage defaultMode="superadmin" />} />
            <Route path="/admin/:tab" element={<AdminPage defaultMode="superadmin" />} />
            <Route path="/sub-admin" element={<AdminPage defaultMode="subadmin" />} />
            <Route path="/sub-admin/:tab" element={<AdminPage defaultMode="subadmin" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </DataProvider>
  );
}
