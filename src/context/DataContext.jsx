import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '../lib/api';
import {
  FALLBACK_BREAKDOWNS,
  FALLBACK_PORTFOLIO_SERVICE,
  FALLBACK_PROJECTS,
  FALLBACK_SETTINGS,
} from '../lib/defaults';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [breakdowns, setBreakdowns] = useState(FALLBACK_BREAKDOWNS);
  const [portfolioService, setPortfolioService] = useState(FALLBACK_PORTFOLIO_SERVICE);
  const [projects, setProjects] = useState(FALLBACK_PROJECTS);
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);
  const [dbError, setDbError] = useState('');
  const [adminToken, setAdminToken] = useState(() => getStoredToken());

  const refreshData = useCallback(async () => {
    try {
      const data = await apiRequest('/api/bootstrap');
      if (data.breakdowns?.length) setBreakdowns(data.breakdowns);
      if (data.portfolioService) setPortfolioService(data.portfolioService);
      if (data.projects?.length) setProjects(data.projects);
      if (data.settings) setSettings(data.settings);
      setDbConnected(true);
      setDbError('');
      return true;
    } catch (err) {
      const message = err.details || err.message || 'API / MongoDB not connected';
      console.warn('[Karan OCH] API unavailable, using fallback data:', message);
      setDbConnected(false);
      setDbError(message);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    let timerId = null;

    async function loadWithRetry(attempt = 0) {
      const ok = await refreshData();
      if (!ok && active && attempt < 4) {
        timerId = setTimeout(() => loadWithRetry(attempt + 1), 1500);
      }
    }

    loadWithRetry(0);

    const onFocus = () => {
      refreshData();
    };
    window.addEventListener('focus', onFocus);

    return () => {
      active = false;
      if (timerId) clearTimeout(timerId);
      window.removeEventListener('focus', onFocus);
    };
  }, [refreshData]);

  const saveAdminToken = (token) => {
    setStoredToken(token);
    setAdminToken(token);
  };

  const logoutAdmin = () => {
    setStoredToken('');
    setAdminToken('');
  };

  return (
    <DataContext.Provider
      value={{
        breakdowns,
        portfolioService,
        projects,
        settings,
        loading,
        dbConnected,
        dbError,
        refreshData,
        adminToken,
        saveAdminToken,
        logoutAdmin,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useSiteData must be used inside DataProvider');
  return ctx;
}
