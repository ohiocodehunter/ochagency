import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as Tabs from '@radix-ui/react-tabs';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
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
} from 'lucide-react';
import { toast } from 'sonner';
import { useSiteData } from '../context/DataContext';
import { apiRequest } from '../lib/api';
import { BreakdownsManager } from '../components/admin/BreakdownsManager';
import { PortfolioServiceManager } from '../components/admin/PortfolioServiceManager';
import { LeadsManager } from '../components/admin/LeadsManager';
import { SiteSettingsManager } from '../components/admin/SiteSettingsManager';
import { cn } from '../lib/utils';

const VALID_TABS = ['breakdowns', 'portfolio', 'leads', 'settings'];

export function AdminPage() {
  const { tab } = useParams();
  const navigate = useNavigate();
  const { adminToken, saveAdminToken, logoutAdmin, refreshData, dbConnected } = useSiteData();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [overview, setOverview] = useState(null);
  const [loadingOverview, setLoadingOverview] = useState(false);

  const activeTab = VALID_TABS.includes(tab) ? tab : 'breakdowns';

  const handleTabChange = (nextTab) => {
    navigate(nextTab === 'breakdowns' ? '/admin' : `/admin/${nextTab}`);
  };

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
        body: JSON.stringify({ email: email.trim(), password }),
      });
      saveAdminToken(res.token);
      setPassword('');
      toast.success('Signed in to Admin Panel');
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

  if (!adminToken) {
    return (
      <main className="mx-auto flex min-h-[80vh] max-w-[460px] items-center px-5 py-16">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full rounded-xl border border-[var(--line2)] bg-[var(--panel)] p-8"
        >
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--red-soft)] text-[var(--red2)]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <p className="eyebrow">MongoDB Admin</p>
          <h1 className="font-disp mt-2 mb-2 text-2xl font-extrabold">Sign in to manage site</h1>
          <p className="mb-6 text-sm text-[var(--muted)]">
            Manage Dev Breakdowns, Portfolio Services, Showcase Projects, Waitlist, and Client
            Enquiries.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="font-mono-och mb-1 block text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
                className="min-h-[48px] w-full rounded-[10px] border border-[var(--line2)] bg-[#0b0a0f] px-4 py-2.5 text-[var(--text)] outline-none placeholder:text-[#5c5563] focus:border-[var(--red2)]"
              />
            </div>
            <div>
              <label
                htmlFor="admin-password"
                className="font-mono-och mb-1 block text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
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
              {loggingIn ? 'Signing in...' : 'Sign in to Admin →'}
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

  const breakdowns = overview?.breakdowns || [];
  const waitlist = overview?.waitlist || [];
  const enquiries = overview?.enquiries || [];
  const projects = overview?.projects || [];

  return (
    <main className="mx-auto max-w-[1240px] px-5 py-10 sm:px-6">
      {/* ADMIN HEADER */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <p className="eyebrow">Control Center</p>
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
            Karan OCH Admin Panel
          </h1>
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
          <button
            type="button"
            onClick={handleReseed}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line2)] px-4 py-2 text-xs font-bold text-[var(--muted)] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
          </button>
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
          ['Dev Breakdowns', breakdowns.length, 'In MongoDB'],
          ['Showcase Projects', projects.length, 'On Portfolio page'],
          ['Waitlist Signups', waitlist.length, 'Founding leads'],
          ['Portfolio Briefs', enquiries.length, 'Client enquiries'],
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

      {/* ADMIN TABS */}
      <Tabs.Root value={activeTab} onValueChange={handleTabChange}>
        <Tabs.List className="mb-6 flex flex-wrap gap-2 border-b border-[var(--line)] pb-3">
          {[
            ['breakdowns', BookOpen, 'Dev Breakdowns'],
            ['portfolio', Briefcase, 'Portfolio Service & Projects'],
            ['leads', Users, `Waitlist & Briefs (${waitlist.length + enquiries.length})`],
            ['settings', Settings, 'Site Settings'],
          ].map(([key, Icon, label]) => (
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

        {!overview && loadingOverview ? (
          <div className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-10 text-center text-[var(--muted)]">
            Loading MongoDB collections...
          </div>
        ) : overview ? (
          <>
            <Tabs.Content value="breakdowns">
              <BreakdownsManager breakdowns={breakdowns} onUpdated={handleUpdated} />
            </Tabs.Content>

            <Tabs.Content value="portfolio">
              <PortfolioServiceManager
                portfolioService={overview.portfolioService}
                projects={projects}
                onUpdated={handleUpdated}
              />
            </Tabs.Content>

            <Tabs.Content value="leads">
              <LeadsManager
                waitlist={waitlist}
                enquiries={enquiries}
                onUpdated={handleUpdated}
              />
            </Tabs.Content>

            <Tabs.Content value="settings">
              <SiteSettingsManager settings={overview.settings} onUpdated={handleUpdated} />
            </Tabs.Content>
          </>
        ) : (
          <div className="rounded-xl border border-[rgba(255,70,94,0.4)] bg-[var(--red-soft)] p-6 text-sm text-[#ffc2ca]">
            Could not load MongoDB admin data. Make sure <code className="rounded bg-black/40 px-1.5 py-0.5">MONGODB_URI</code> is set and the API server is running.
          </div>
        )}
      </Tabs.Root>
    </main>
  );
}
