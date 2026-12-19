import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';

export function Reveal({ children, className = '', delay = 0, y = 24 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay, ease: [0.2, 0.7, 0.2, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function CursorGlow() {
  const [pos, setPos] = useState({ x: -999, y: -999, enabled: false });

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (reduced || !fine) return;

    const onMove = (e) => {
      setPos({ x: e.clientX, y: e.clientY, enabled: true });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  if (!pos.enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed z-0 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full"
      style={{
        left: pos.x,
        top: pos.y,
        background: 'radial-gradient(circle, rgba(232,38,61,.095), transparent 65%)',
      }}
    />
  );
}

export function Ticker({ items = [], dark = false }) {
  if (!items || items.length === 0) return null;
  const repeated = [...items, ...items];

  return (
    <div
      aria-hidden="true"
      className={cn(
        'overflow-hidden border-b border-[var(--line)] py-2.5',
        dark
          ? 'border-y border-[var(--line)] bg-[var(--bg2)] text-[var(--muted)]'
          : 'bg-[var(--red)] text-white'
      )}
    >
      <div className="animate-ticker flex w-max">
        {repeated.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="font-mono-och whitespace-nowrap px-6 text-[0.76rem] font-bold tracking-[0.14em] uppercase"
          >
            {item}{' '}
            <b className={dark ? 'text-[var(--red2)]' : 'text-white/80'}>&nbsp;✦</b>
          </span>
        ))}
      </div>
    </div>
  );
}

export function StatusChip({ children, className = '' }) {
  return (
    <span
      className={cn(
        'font-mono-och inline-flex items-center gap-2 rounded-full border border-[var(--line2)] px-3.5 py-1.5 text-[0.72rem] font-bold tracking-[0.08em] text-[var(--muted)] uppercase',
        className
      )}
    >
      <span className="h-2 w-2 flex-none animate-pulse rounded-full bg-[var(--green)]" />
      {children}
    </span>
  );
}

export function SectionHeader({ number, label, title, lede, paper = false }) {
  return (
    <div className="mb-10 grid grid-cols-1 items-start gap-4 md:grid-cols-[190px_1fr] md:gap-8">
      <div
        className={cn(
          'font-mono-och border-t-2 border-[var(--red)] pt-3.5 text-[0.78rem] font-bold tracking-[0.18em] uppercase',
          paper ? 'text-[#8a7f8c]' : 'text-[var(--dim)]'
        )}
      >
        <b
          className={cn(
            'font-disp mr-2.5 inline text-2xl leading-none tracking-[-0.04em] md:mr-0 md:mb-1.5 md:block md:text-[2.6rem]',
            paper ? 'text-[#17121a]' : 'text-[var(--text)]'
          )}
        >
          {number}
        </b>
        {label}
      </div>
      <div>
        {title && (
          <h2 className="font-disp mb-4 max-w-[17em] text-[clamp(2.1rem,5vw,3.5rem)] leading-[1.02] font-extrabold">
            {title}
          </h2>
        )}
        {lede && (
          <p
            className={cn(
              'max-w-[38em] text-[1.06rem]',
              paper ? 'text-[#554a58]' : 'text-[var(--muted)]'
            )}
          >
            {lede}
          </p>
        )}
      </div>
    </div>
  );
}

export function MotionButton({ children, className = '', ...props }) {
  return (
    <motion.button
      whileHover={{ y: -1.5 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}
