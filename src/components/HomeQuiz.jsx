import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/DataContext';
import { inr } from '../lib/utils';

const QUIZ_QUESTIONS = [
  {
    q: "What's your biggest bottleneck right now?",
    hint: 'Be honest — this decides everything.',
    opts: [
      { t: 'I apply and hear nothing back', s: 'dev' },
      { t: "My work exists, but there's no good link to share", s: 'portfolio' },
      { t: "I don't post because I don't know what works", s: 'dev' },
      { t: 'People ask for my portfolio and I send a PDF', s: 'portfolio' },
    ],
  },
  {
    q: 'How soon do you need a win?',
    hint: 'Timeline changes the prescription.',
    opts: [
      { t: 'This month — applications are live', s: 'portfolio' },
      { t: "This semester — I'm building momentum", s: 'dev' },
      { t: 'ASAP — a recruiter/founder asked for my link', s: 'portfolio' },
      { t: 'Steadily — I want a weekly system', s: 'dev' },
    ],
  },
  {
    q: 'What would you rather invest?',
    hint: 'Both are priced for students. Pick your style.',
    opts: [
      { t: 'Monthly membership to learn the patterns myself', s: 'dev' },
      { t: 'One-time fee, done-for-me', s: 'portfolio' },
      { t: "Time — I'll do the weekly action plans", s: 'dev' },
      { t: 'Money — just build it properly for me', s: 'portfolio' },
    ],
  },
];

export function HomeQuiz() {
  const { settings, portfolioService } = useSiteData();
  const [step, setStep] = useState(0);
  const [score, setScore] = useState({ dev: 0, portfolio: 0 });

  const devPrice = settings?.devMonthlyPrice ?? 499;
  const basePrice = portfolioService?.basePrice ?? 7999;
  const portfolioCurrency = portfolioService?.currencySymbol || '₹';

  const choose = (side) => {
    setScore((prev) => ({ ...prev, [side]: prev[side] + 1 }));
    setStep((s) => s + 1);
  };

  const reset = () => {
    setStep(0);
    setScore({ dev: 0, portfolio: 0 });
  };

  const done = step >= QUIZ_QUESTIONS.length;
  const current = QUIZ_QUESTIONS[step];
  const recommendDev = score.dev >= score.portfolio;

  return (
    <div
      className="relative rounded-[10px] border border-[var(--line2)] bg-[var(--panel)] p-6 sm:p-8"
      aria-live="polite"
    >
      <div className="mb-6 flex gap-1.5" aria-hidden="true">
        {QUIZ_QUESTIONS.map((_, idx) => (
          <motion.span
            key={idx}
            initial={false}
            animate={{
              backgroundColor: idx <= step ? '#e8263d' : 'rgba(255,255,255,0.12)',
            }}
            className="block h-1 flex-1 rounded-full"
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {!done ? (
          <motion.div
            key={`q-${step}`}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.22 }}
          >
            <p className="eyebrow">
              Question {step + 1} / {QUIZ_QUESTIONS.length}
            </p>
            <h3 className="font-disp mt-2.5 mb-2 text-[1.5rem] leading-[1.15] font-extrabold">
              {current.q}
            </h3>
            <p className="mb-5 text-[0.94rem] text-[var(--muted)]">{current.hint}</p>
            <div className="grid gap-2.5">
              {current.opts.map((opt) => (
                <motion.button
                  key={opt.t}
                  type="button"
                  whileHover={{ x: 3 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => choose(opt.s)}
                  className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-[var(--line2)] bg-white/[0.03] px-4.5 py-3.5 text-left font-bold text-[var(--text)] transition-colors hover:border-[rgba(255,70,94,0.6)] hover:bg-[var(--red-soft)]"
                >
                  <span>{opt.t}</span>
                  <ArrowRight className="h-4 w-4 flex-none text-[var(--red2)]" />
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
          >
            <p className="eyebrow">Your door</p>
            {recommendDev ? (
              <>
                <h3 className="font-disp mt-2.5 mb-3 text-[1.9rem] leading-[1.06] font-extrabold">
                  Start with Dev Breakdowns.
                </h3>
                <p className="mb-6 text-[var(--muted)]">
                  Your bottleneck is <strong className="text-[var(--text)]">signal, not surface</strong> — you need to see what actually gets students replies, then copy it weekly. Join the founding waitlist free, read Issue #001, and run the 7-day plan.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/dev-breakdowns"
                    className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full bg-[var(--red)] px-6 py-3 font-extrabold text-white transition hover:bg-[var(--red2)]"
                  >
                    Open Dev Breakdowns — {inr(devPrice)}/mo →
                  </Link>
                  <Link
                    to="/portfolio-service"
                    className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-[var(--line2)] px-5 py-3 font-bold text-[var(--text)] transition hover:bg-white/6"
                  >
                    Or see Portfolio Service
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h3 className="font-disp mt-2.5 mb-3 text-[1.9rem] leading-[1.06] font-extrabold">
                  Start with the Portfolio Service.
                </h3>
                <p className="mb-6 text-[var(--muted)]">
                  Your bottleneck is <strong className="text-[var(--text)]">the link itself</strong> — your work deserves a page that sells it in 30 seconds. Estimate your build in two minutes and get a fixed quote in writing.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/portfolio-service"
                    className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full bg-[var(--red)] px-6 py-3 font-extrabold text-white transition hover:bg-[var(--red2)]"
                  >
                    Open Portfolio Service — from {inr(basePrice, portfolioCurrency)} →
                  </Link>
                  <Link
                    to="/dev-breakdowns"
                    className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-[var(--line2)] px-5 py-3 font-bold text-[var(--text)] transition hover:bg-white/6"
                  >
                    Or see Dev Breakdowns
                  </Link>
                </div>
              </>
            )}
            <button
              type="button"
              onClick={reset}
              className="font-mono-och mt-3 inline-flex min-h-[44px] cursor-pointer items-center gap-2 px-1 text-[0.74rem] tracking-[0.1em] text-[var(--dim)] uppercase underline hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retake the quiz
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
