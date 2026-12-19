import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { Toaster } from 'sonner';
import { useSiteData } from '../context/DataContext';
import { CursorGlow } from './MotionPrimitives';
import { cn, inr } from '../lib/utils';

export function Layout() {
  const { settings, portfolioService } = useSiteData();
  const location = useLocation();

  const devPrice = settings?.devMonthlyPrice ?? 499;
  const basePrice = portfolioService?.basePrice ?? 7999;
  const isAdmin = location.pathname.startsWith('/admin');

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/dev-breakdowns', label: 'Dev Breakdowns' },
    { to: '/portfolio-service', label: 'Portfolio Service' },
  ];

  return (
    <div className="relative min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <CursorGlow />
      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#141118',
            border: '1px solid rgba(244,239,232,0.2)',
            color: '#f4efe8',
          },
        }}
      />

      <nav
        aria-label="Main"
        className="sticky top-0 z-50 border-b border-[var(--line)] bg-[rgba(10,9,11,0.86)] backdrop-blur-md"
      >
        <div className="mx-auto flex min-h-[66px] max-w-[1240px] items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <Link
            to="/"
            className="font-disp flex min-h-[44px] flex-none items-center gap-2.5 text-[1.08rem] font-extrabold tracking-[-0.02em] no-underline"
          >
            <motion.span
              whileHover={{ rotate: 0, scale: 1.06 }}
              className="font-mono-och grid h-9 w-9 flex-none -rotate-4 place-items-center rounded bg-[var(--red)] text-[0.8rem] font-bold text-white"
            >
              &lt;/&gt;
            </motion.span>
            <span className="hidden sm:block">
              {settings?.brandName || 'Karan OCH'}
              <small className="font-mono-och block text-[0.58rem] font-bold tracking-[0.2em] text-[var(--muted)] uppercase">
                {settings?.brandTagline || 'Build · Learn · Ship'}
              </small>
            </span>
          </Link>

          <span className="font-mono-och hidden text-[0.72rem] tracking-[0.06em] whitespace-nowrap text-[var(--dim)] lg:block">
            BREAKDOWNS {inr(devPrice)}/MO &nbsp;·&nbsp; PORTFOLIO FROM {inr(basePrice)}
          </span>

          <div className="flex items-center gap-1 sm:gap-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'relative inline-flex min-h-[42px] items-center rounded-full border border-transparent px-3 py-2 text-[0.82rem] font-bold whitespace-nowrap transition-colors sm:px-4 sm:text-[0.92rem]',
                    isActive
                      ? 'border-[rgba(255,70,94,0.45)] bg-[var(--red-soft)] text-white'
                      : 'text-[var(--muted)] hover:text-white'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}

            <Link
              to="/admin"
              className={cn(
                'ml-1 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.78rem] font-bold transition',
                isAdmin
                  ? 'border-[var(--red2)] bg-[var(--red)] text-white'
                  : 'border-[var(--line2)] bg-white/[0.03] text-[var(--muted)] hover:border-white/40 hover:text-white'
              )}
              title="Open Admin Panel"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          </div>
        </div>
      </nav>

      <div className="relative z-10">
        <Outlet />
      </div>

      {!isAdmin && (
        <footer className="relative z-10 border-t border-[var(--line)] py-10 text-[0.92rem] text-[var(--dim)]">
          <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-6">
            <span>
              <strong className="text-[var(--text)]">{settings?.brandName || 'Karan OCH'}</strong> · Dev Breakdowns &amp; Portfolio Service
            </span>
            <span className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link to="/" className="font-bold text-[var(--muted)] no-underline hover:text-white">
                Home
              </Link>
              <Link to="/dev-breakdowns" className="font-bold text-[var(--muted)] no-underline hover:text-white">
                Dev Breakdowns
              </Link>
              <Link to="/portfolio-service" className="font-bold text-[var(--muted)] no-underline hover:text-white">
                Portfolio Service
              </Link>
              <Link to="/admin" className="font-bold text-[var(--muted)] no-underline hover:text-white">
                Admin Panel
              </Link>
              <a
                href={portfolioService?.showcaseUrl || 'https://ohiocodehunter.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[var(--muted)] no-underline hover:text-white"
              >
                ohiocodehunter.com
              </a>
              <a
                href={portfolioService?.githubUrl || 'https://github.com/ohiocodehunter'}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[var(--muted)] no-underline hover:text-white"
              >
                GitHub
              </a>
            </span>
            <span>Built in public. No hype, no guarantees.</span>
          </div>
        </footer>
      )}
    </div>
  );
}
