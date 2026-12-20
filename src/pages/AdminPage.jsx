import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import * as Tabs from '@radix-ui/react-tabs';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  UserCheck,
  RefreshCw,
  LogOut,
  RotateCcw,
  BookOpen,
  Briefcase,
  Users,
  Settings,
  Database,
  Eye,
  EyeOff,
  Lock,
} from 'lucide-react';
import { toast } from 'sonner';
import { useSiteData } from '../context/DataContext';
import { apiRequest } from '../lib/api';
import { BreakdownsManager } from '../components/admin/BreakdownsManager';
import { PortfolioServiceManager } from '../components/admin/PortfolioServiceManager';
import { LeadsManager } from '../components/admin/LeadsManager';
import { SiteSettingsManager } from '../components/admin/SiteSettingsManager';
import { SubAdminAccessManager } from '../components/admin/SubAdminAccessManager';
import { SeoHead } from '../components/SeoHead';
import { cn } from '../lib/utils';

export function AdminPage({ defaultMode = 'superadmin' }) {
  const { tab } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { adminToken, saveAdminToken, logoutAdmin, refreshData, dbConnected } = useSiteData();

  const isSubAdminRoute = location.pathname.startsWith('/sub-admin');
  const basePath = isSubAdminRoute ? '/sub-admin' : '/admin';

  const [loginMode, setLoginMode] = useState(defaultMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [overview, setOverview] = useState(null);
  const [loadingOverview, setLoadingOverview] = useState(false);

  useEffect(() => {
    setLoginMode(defaultMode);
  }, [defaultMode]);

  const fetchOverview = useCallback(async () => {
    if (!adminToken) return;
    setLoadingOverview(true);
    try {
      const data = await apiRequest('/api/admin/overview');
      setOverview(data);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        logoutAdmin();
      }
      toast.error(err.message || 'Could not load admin data');
    } finally {
      setLoadingOverview(false);
    }
  }, [adminToken, logoutAdmin]);

  useEffect(() => {
    if (adminToken) fetchOverview();
    else setOverview(null);
  }, [adminToken, fetchOverview]);

  const handleUpdated = async () => {
    await Promise.all([fetchOverview(), refreshData()]);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password, mode: loginMode }),
      });
      saveAdminToken(res.token);
      setPassword('');
      toast.success(
        res.admin?.role === 'subadmin'
          ? 'Signed in to Sub-Admin Panel'
          : 'Signed in to Super Admin Panel'
      );
    } catch (err) {
      const msg = err.message || 'Login failed';
      setLoginError(msg);
      toast.error(msg);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleReseed = async () => {
    if (
      !window.confirm(
        'Reset Breakdowns, Portfolio Service, Projects, and Site Settings back to default seed content? (Waitlist and Enquiries are kept.)'
      )
    ) {
      return;
    }
    try {
      await apiRequest('/api/admin/reseed', { method: 'POST' });
      toast.success('MongoDB defaults restored');
      await handleUpdated();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const role = overview?.role || 'superadmin';
  const isSuperAdmin = role === 'superadmin';
  const perms = overview?.permissions || {};
  const breakdowns = overview?.breakdowns || [];
  const waitlist = overview?.waitlist || [];
  const enquiries = overview?.enquiries || [];
  const projects = overview?.projects || [];

  const availableTabs = useMemo(() => {
    if (!overview) return [];
    const list = [];
    if (isSuperAdmin || perms.manageBreakdowns) {
      list.push({ key: 'breakdowns', icon: BookOpen, label: 'Dev Breakdowns' });
    }
    if (isSuperAdmin || perms.managePortfolioService || perms.manageProjects) {
      list.push({
        key: 'portfolio',
        icon: Briefcase,
        label:
          isSuperAdmin || (perms.managePortfolioService && perms.manageProjects)
            ? 'Portfolio Service & Projects'
            : perms.managePortfolioService
              ? 'Portfolio Service'
              : 'Showcase Projects',
      });
    }
    if (isSuperAdmin || perms.viewLeads || perms.manageLeads) {
      list.push({
        key: 'leads',
        icon: Users,
        label: `Waitlist & Briefs (${waitlist.length + enquiries.length})`,
      });
    }
    if (isSuperAdmin || perms.manageSettings) {
      list.push({ key: 'settings', icon: Settings, label: 'Site Settings' });
    }
    if (isSuperAdmin) {
      list.push({ key: 'access', icon: ShieldCheck, label: 'Sub-Admin Access' });
    }
    return list;
  }, [overview, isSuperAdmin, perms, waitlist.length, enquiries.length]);

  const activeTab = useMemo(() => {
    if (availableTabs.some((t) => t.key === tab)) return tab;
    return availableTabs[0]?.key || 'breakdowns';
  }, [availableTabs, tab]);

  const handleTabChange = (nextTab) => {
    const firstKey = availableTabs[0]?.key;
    navigate(nextTab === firstKey ? basePath : `${basePath}/${nextTab}`);
  };

  if (!adminToken) {
    return (
      <main className="mx-auto flex min-h-[80vh] max-w-[460px] items-center px-5 py-16">
        <SeoHead
          title="Admin Sign In | Karan OCH"
          description="Restricted admin portal."
          noindex
        />
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full rounded-xl border border-[var(--line2)] bg-[var(--panel)] p-8"
        >
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--red-soft)] text-[var(--red2)]">
            {loginMode === 'subadmin' ? (
              <UserCheck className="h-6 w-6" />
            ) : (
              <ShieldCheck className="h-6 w-6" />
            )}
          </div>
          <p className="eyebrow">
            {loginMode === 'subadmin' ? 'Sub-Admin Panel' : 'Super Admin Panel'}
          </p>
          <h1 className="font-disp mt-2 mb-2 text-2xl font-extrabold">
            {loginMode === 'subadmin' ? 'Sub-Admin Sign In' : 'Sign in to manage site'}
          </h1>
          <p className="mb-5 text-sm text-[var(--muted)]">
            {loginMode === 'subadmin'
              ? 'Access only the sections authorized by the Super Admin.'
              : 'Full access to Dev Breakdowns, Portfolio Service, Leads, Settings, and Sub-Admin permissions.'}
          </p>

          <div className="mb-5 grid grid-cols-2 gap-2 rounded-full border border-[var(--line2)] bg-black/30 p-1">
            <button
              type="button"
              onClick={() => {
                setLoginMode('superadmin');
                setLoginError('');
              }}
              className={cn(
                'cursor-pointer rounded-full py-2 text-xs font-extrabold transition',
                loginMode === 'superadmin'
                  ? 'bg-[var(--red)] text-white'
                  : 'text-[var(--muted)] hover:text-white'
              )}
            >
              Super Admin
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMode('subadmin');
                setLoginError('');
              }}
              className={cn(
                'cursor-pointer rounded-full py-2 text-xs font-extrabold transition',
                loginMode === 'subadmin'
                  ? 'bg-[var(--red)] text-white'
                  : 'text-[var(--muted)] hover:text-white'
              )}
            >
              Sub-Admin
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="font-mono-och mb-1 block text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase"
              >
                {loginMode === 'subadmin' ? 'Email (optional unless locked)' : 'Admin Email'}
              </label>
              <input
                id="admin-email"
                type="email"
                required={loginMode !== 'subadmin'}
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  loginMode === 'subadmin' ? 'Sub-admin email (if set)' : 'Enter admin email'
                }
                className="min-h-[48px] w-full rounded-[10px] border border-[var(--line2)] bg-[#0b0a0f] px-4 py-2.5 text-[var(--text)] outline-none placeholder:text-[#5c5563] focus:border-[var(--red2)]"
              />
            </div>
            <div>
              <label
                htmlFor="admin-password"
                className="font-mono-och mb-1 block text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase"
              >
                {loginMode === 'subadmin' ? 'Sub-Admin Password' : 'Password'}
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    loginMode === 'subadmin'
                      ? 'Enter sub-admin password'
                      : 'Enter admin password'
                  }
                  className="min-h-[48px] w-full rounded-[10px] border border-[var(--line2)] bg-[#0b0a0f] py-2.5 pr-11 pl-4 text-[var(--text)] outline-none placeholder:text-[#5c5563] focus:border-[var(--red2)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[var(--dim)] hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="min-h-[50px] w-full cursor-pointer rounded-full bg-[var(--red)] font-extrabold text-white transition hover:bg-[var(--red2)] disabled:opacity-60"
            >
              {loggingIn
                ? 'Signing in...'
                : loginMode === 'subadmin'
                  ? 'Sign in as Sub-Admin →'
                  : 'Sign in as Super Admin →'}
            </button>

            {loginError && (
              <div
                role="alert"
                className="rounded-[10px] border border-[rgba(255,70,94,0.45)] bg-[var(--red-soft)] p-3.5 text-sm text-[#ffc2ca]"
              >
                {loginError}
              </div>
            )}
          </form>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1240px] px-5 py-10 sm:px-6">
      <SeoHead
        title={isSuperAdmin ? 'Super Admin Panel | Karan OCH' : 'Sub-Admin Panel | Karan OCH'}
        description="Restricted admin dashboard."
        noindex
      />
      {/* ADMIN HEADER */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="eyebrow">Control Center</p>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.7rem] font-bold',
                isSuperAdmin
                  ? 'bg-[var(--red-soft)] text-[var(--red2)]'
                  : 'bg-sky-500/15 text-sky-300'
              )}
            >
              {isSuperAdmin ? (
                <>
                  <ShieldCheck className="h-3 w-3" /> Super Admin
                </>
              ) : (
                <>
                  <UserCheck className="h-3 w-3" /> Sub-Admin
                </>
              )}
            </span>
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.7rem] font-bold',
                dbConnected
                  ? 'bg-[rgba(47,212,140,0.12)] text-[var(--green)]'
                  : 'bg-amber-500/15 text-amber-300'
              )}
            >
              <Database className="h-3 w-3" />
              {dbConnected ? 'MongoDB Connected' : 'Check MongoDB'}
            </span>
          </div>
          <h1 className="font-disp mt-1.5 mb-0 text-3xl font-extrabold">
            {isSuperAdmin ? 'Karan OCH Super Admin Panel' : 'Karan OCH Sub-Admin Panel'}
          </h1>
          {overview?.email && (
            <p className="mt-1 mb-0 text-xs text-[var(--dim)]">
              Signed in as <span className="text-[var(--muted)]">{overview.email}</span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={fetchOverview}
            disabled={loadingOverview}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line2)] px-4 py-2 text-xs font-bold text-[var(--text)] hover:bg-white/6"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', loadingOverview && 'animate-spin')} />
            Refresh
          </button>
          {isSuperAdmin && (
            <button
              type="button"
              onClick={handleReseed}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line2)] px-4 py-2 text-xs font-bold text-[var(--muted)] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
            </button>
          )}
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[rgba(255,70,94,0.35)] px-4 py-2 text-xs font-bold text-[var(--red2)] hover:bg-[var(--red-soft)]"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>
      </div>

      {/* SUMMARY STATS */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['Dev Breakdowns', isSuperAdmin || perms.manageBreakdowns ? breakdowns.length : '—', 'In MongoDB'],
          ['Showcase Projects', isSuperAdmin || perms.manageProjects ? projects.length : '—', 'On Portfolio page'],
          ['Waitlist Signups', isSuperAdmin || perms.viewLeads ? waitlist.length : '—', 'Founding leads'],
          ['Portfolio Bookings', isSuperAdmin || perms.viewLeads ? enquiries.length : '—', 'Booked clients'],
        ].map(([label, val, sub]) => (
          <div
            key={label}
            className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4.5"
          >
            <span className="font-mono-och text-[0.68rem] font-bold tracking-[0.12em] text-[var(--dim)] uppercase">
              {label}
            </span>
            <div className="font-disp mt-1 text-3xl font-extrabold">{val}</div>
            <span className="text-xs text-[var(--muted)]">{sub}</span>
          </div>
        ))}
      </div>

      {!overview && loadingOverview ? (
        <div className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-10 text-center text-[var(--muted)]">
          Loading MongoDB collections...
        </div>
      ) : overview && availableTabs.length === 0 ? (
        <div className="rounded-xl border border-[rgba(255,178,36,0.4)] bg-amber-500/10 p-8 text-center">
          <Lock className="mx-auto mb-3 h-8 w-8 text-[var(--amber)]" />
          <h2 className="font-disp text-xl font-bold">No authorized sections yet</h2>
          <p className="mt-1 mb-0 text-sm text-[var(--muted)]">
            Ask the Super Admin to enable at least one permission for Sub-Admin access.
          </p>
        </div>
      ) : overview ? (
        <Tabs.Root value={activeTab} onValueChange={handleTabChange}>
          <Tabs.List className="mb-6 flex flex-wrap gap-2 border-b border-[var(--line)] pb-3">
            {availableTabs.map(({ key, icon: Icon, label }) => (
              <Tabs.Trigger
                key={key}
                value={key}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--line2)] px-4.5 py-2.5 text-sm font-bold text-[var(--muted)] transition hover:text-white',
                  'data-[state=active]:border-[var(--red)] data-[state=active]:bg-[var(--red)] data-[state=active]:text-white'
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          {(isSuperAdmin || perms.manageBreakdowns) && (
            <Tabs.Content value="breakdowns">
              <BreakdownsManager breakdowns={breakdowns} onUpdated={handleUpdated} />
            </Tabs.Content>
          )}

          {(isSuperAdmin || perms.managePortfolioService || perms.manageProjects) && (
            <Tabs.Content value="portfolio">
              <PortfolioServiceManager
                portfolioService={overview.portfolioService}
                projects={projects}
                canManageService={isSuperAdmin || perms.managePortfolioService}
                canManageProjects={isSuperAdmin || perms.manageProjects}
                onUpdated={handleUpdated}
              />
            </Tabs.Content>
          )}

          {(isSuperAdmin || perms.viewLeads || perms.manageLeads) && (
            <Tabs.Content value="leads">
              <LeadsManager
                waitlist={waitlist}
                enquiries={enquiries}
                canManageLeads={isSuperAdmin || perms.manageLeads}
                onUpdated={handleUpdated}
              />
            </Tabs.Content>
          )}

          {(isSuperAdmin || perms.manageSettings) && (
            <Tabs.Content value="settings">
              <SiteSettingsManager settings={overview.settings} onUpdated={handleUpdated} />
            </Tabs.Content>
          )}

          {isSuperAdmin && (
            <Tabs.Content value="access">
              <SubAdminAccessManager
                subAdminConfig={overview.subAdminConfig}
                onUpdated={handleUpdated}
              />
            </Tabs.Content>
          )}
        </Tabs.Root>
      ) : (
        <div className="rounded-xl border border-[rgba(255,70,94,0.4)] bg-[var(--red-soft)] p-6 text-sm text-[#ffc2ca]">
          Could not load MongoDB admin data. Make sure{' '}
          <code className="rounded bg-black/40 px-1.5 py-0.5">MONGODB_URI</code> is set and the API
          server is running.
        </div>
      )}
    </main>
  );
}
