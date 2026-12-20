import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import * as Tabs from '@radix-ui/react-tabs';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Download, Lock, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useSiteData } from '../context/DataContext';
import { Reveal, SectionHeader, StatusChip, Ticker } from '../components/MotionPrimitives';
import { FaqAccordion } from '../components/FaqAccordion';
import { SeoHead } from '../components/SeoHead';
import { apiRequest } from '../lib/api';
import { cn, inr } from '../lib/utils';

export function DevBreakdownsPage() {
  const { breakdowns, settings, portfolioService } = useSiteData();
  const [searchParams, setSearchParams] = useSearchParams();

  const publishedList = useMemo(
    () => breakdowns.filter((b) => b.status === 'published'),
    [breakdowns]
  );
  const defaultFeatured =
    publishedList.find((b) => b.isFeatured) || publishedList[0] || breakdowns[0];

  const urlIssueSlug = searchParams.get('issue') || '';
  const [selectedSlug, setSelectedSlug] = useState(urlIssueSlug);
  const activeIssue =
    publishedList.find((b) => b.slug === (urlIssueSlug || selectedSlug)) || defaultFeatured;

  const selectIssue = (slug) => {
    setSelectedSlug(slug);
    setCheckedDays({});
    if (slug && slug !== defaultFeatured?.slug) {
      setSearchParams({ issue: slug }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const libraryItems = useMemo(
    () => breakdowns.filter((b) => b.slug !== activeIssue?.slug),
    [breakdowns, activeIssue]
  );

  const [libFilter, setLibFilter] = useState('all');
  const [checkedDays, setCheckedDays] = useState({});
  const [activeTab, setActiveTab] = useState('story');

  // Waitlist form state
  const [wName, setWName] = useState('');
  const [wEmail, setWEmail] = useState('');
  const [wGoal, setWGoal] = useState('Landing an internship');
  const [wSubmitting, setWSubmitting] = useState(false);
  const [wResult, setWResult] = useState(null);
  const [wError, setWError] = useState('');

  const devPrice = settings?.devMonthlyPrice ?? 499;
  const portfolioBasePrice = portfolioService?.basePrice ?? 7999;
  const portfolioCurrency = portfolioService?.currencySymbol || '₹';
  const founder = settings?.founderBio || {};
  const actionPlan = activeIssue?.actionPlan || [];
  const doneCount = actionPlan.filter((d) => checkedDays[d.day]).length;

  const filteredLibrary = libraryItems.filter(
    (item) => libFilter === 'all' || item.category === libFilter
  );

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleDay = (dayNum) => {
    setCheckedDays((prev) => ({ ...prev, [dayNum]: !prev[dayNum] }));
  };

  const downloadChecklist = () => {
    const lines = [
      `DEV BREAKDOWNS ${activeIssue?.issueNumber || '#001'} — COPY-THIS 7-DAY PLAN`,
      `${activeIssue?.title || ''} · by Karan OCH — ohiocodehunter.com`,
      '================================================',
      '',
      ...actionPlan.map((d) => `DAY ${d.day} — ${d.title}\n${d.description}\n`),
      '------------------------------------------------',
      `Want a plan like this every week, with templates?`,
      `Join the Dev Breakdowns founding waitlist (${inr(devPrice)}/month at launch).`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dev-breakdowns-${(activeIssue?.slug || '001')}-7-day-plan.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast.success('7-day checklist downloaded');
  };

  const handleWaitlistSubmit = async (e) => {
    e.preventDefault();
    setWError('');
    setWResult(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(wEmail.trim())) {
      setWError('Please enter a valid email address so we can reach you when doors open.');
      return;
    }

    setWSubmitting(true);
    try {
      const res = await apiRequest('/api/waitlist', {
        method: 'POST',
        body: JSON.stringify({
          name: wName.trim(),
          email: wEmail.trim(),
          goal: wGoal,
        }),
      });
      setWResult(res);
      toast.success(res.message || 'Founding waitlist spot saved!');
    } catch (err) {
      setWError(err.message || 'Could not save right now. Check database connection.');
      toast.error(err.message || 'Waitlist submission failed');
    } finally {
      setWSubmitting(false);
    }
  };

  const seo = settings?.seo || {};
  const siteOrigin =
    seo.siteUrl?.trim().replace(/\/+$/, '') ||
    (typeof window !== 'undefined' ? window.location.origin : '');
  const isCustomIssue = urlIssueSlug && activeIssue?.slug === urlIssueSlug;
  const canonicalPath = isCustomIssue
    ? `/dev-breakdowns?issue=${encodeURIComponent(activeIssue.slug)}`
    : '/dev-breakdowns';

  const devJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteOrigin}/` },
          { '@type': 'ListItem', position: 2, name: 'Dev Breakdowns', item: `${siteOrigin}/dev-breakdowns` },
        ],
      },
      ...(activeIssue
        ? [
            {
              '@type': 'Article',
              headline: `${activeIssue.issueNumber} — ${activeIssue.title}`,
              description: activeIssue.summary,
              author: { '@type': 'Person', name: settings?.brandName || 'Karan OCH' },
              mainEntityOfPage: `${siteOrigin}${canonicalPath}`,
            },
          ]
        : []),
      ...((settings?.devFaqs || []).length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: settings.devFaqs.map((f) => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: { '@type': 'Answer', text: f.answer },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <main className="pb-28" aria-label="Dev Breakdowns">
      <SeoHead
        title={
          isCustomIssue && activeIssue
            ? `${activeIssue.issueNumber}: ${activeIssue.title} | Dev Breakdowns`
            : seo.devTitle || 'Dev Breakdowns — Internship Teardowns & Playbooks | Karan OCH'
        }
        description={
          isCustomIssue && activeIssue
            ? activeIssue.summary
            : seo.devDescription || seo.defaultDescription
        }
        canonicalPath={canonicalPath}
        ogType={isCustomIssue ? 'article' : 'website'}
        jsonLd={devJsonLd}
      />
      <div className="mx-auto max-w-[1240px] px-5 pt-6 sm:px-6">
        <Link
          to="/"
          className="font-mono-och inline-flex min-h-[44px] items-center gap-2 text-[0.8rem] font-extrabold tracking-[0.1em] text-[var(--muted)] uppercase no-underline hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Home
        </Link>
      </div>

      {/* HERO */}
      <header className="relative overflow-hidden py-12 pb-18">
        <div
          aria-hidden="true"
          className="font-disp pointer-events-none absolute -right-[1%] -bottom-[6%] text-[clamp(9rem,24vw,21rem)] leading-none font-extrabold text-transparent select-none"
          style={{ WebkitTextStroke: '1px rgba(255,70,94,0.13)' }}
        >
          {activeIssue?.issueNumber || '#001'}
        </div>

        <div className="relative mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-10 px-5 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <StatusChip>
              Founding waitlist open ·{' '}
              {publishedList.length >= 2
                ? `${publishedList.length} issues readable free (#001 & #002)`
                : `Issue ${activeIssue?.issueNumber || '#001'} out`}
            </StatusChip>
            <h1 className="font-disp my-5 text-[clamp(2.8rem,7vw,5.4rem)] leading-[0.98] font-extrabold">
              They landed it.
              <br />I dissected <span className="font-serif-i text-[var(--red2)]">how.</span>
            </h1>
            <p className="mb-7 max-w-[33em] text-[1.12rem] text-[var(--muted)]">
              I&apos;m a 3rd-year student.{' '}
              <strong className="text-[var(--text)]">I don&apos;t have an internship yet.</strong>{' '}
              So every week I research one student developer who{' '}
              <strong className="text-[var(--text)]">did</strong> land one — posts, portfolio,
              outreach, timeline, with sources — and turn it into a plan you can copy this week.{' '}
              <strong className="text-[var(--text)]">Research, not guru teaching.</strong>
            </p>
            <div className="mb-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => scrollTo('d-join')}
                className="inline-flex min-h-[54px] cursor-pointer items-center justify-center rounded-full bg-[var(--red)] px-6.5 py-3.5 font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-[var(--red2)]"
              >
                Reserve my founding seat →
              </button>
              <button
                type="button"
                onClick={() => scrollTo('d-anatomy')}
                className="inline-flex min-h-[54px] cursor-pointer items-center justify-center rounded-full border border-[var(--line2)] bg-transparent px-6.5 py-3.5 font-extrabold text-[var(--text)] transition hover:bg-white/6"
              >
                Read Issue {activeIssue?.issueNumber || '#001'} free
              </button>
            </div>
            <p className="font-mono-och text-[0.76rem] leading-[1.9] tracking-[0.04em] text-[var(--dim)]">
              <b className="text-[var(--green)]">{inr(devPrice)}/month</b> founding price · free to
              join the waitlist
              <br />
              No payment today · no internship guarantee · cancel anytime later
            </p>
          </div>

          {activeIssue && (
            <motion.div
              whileHover={{ rotate: 0, scale: 1.01 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="overflow-hidden rounded-[10px] border border-[var(--line2)] bg-[var(--panel)] shadow-[0_40px_90px_rgba(0,0,0,0.55)] lg:rotate-[1.4deg]"
            >
              <div className="font-mono-och flex flex-wrap justify-between gap-3 border-b border-[var(--line)] px-5 py-3.5 text-[0.74rem] tracking-[0.12em] text-[var(--muted)] uppercase">
                <span>
                  <b className="text-[var(--red2)]">Issue {activeIssue.issueNumber}</b> ·{' '}
                  {activeIssue.categoryLabel}
                </span>
                <span>{activeIssue.company}</span>
              </div>
              <div className="p-6.5">
                <h3 className="font-disp mb-1.5 text-[1.5rem] leading-[1.15] font-bold">
                  {activeIssue.title}
                </h3>
                <p className="mb-5 text-[0.95rem] text-[var(--muted)]">{activeIssue.summary}</p>
                {activeIssue.stats?.length > 0 && (
                  <div className="grid grid-cols-2 border-t border-[var(--line)] sm:grid-cols-4">
                    {activeIssue.stats.map((st, idx) => (
                      <div
                        key={idx}
                        className={`border-t border-[var(--line)] px-3.5 py-4 sm:border-t-0 ${
                          idx > 0 ? 'sm:border-l' : 'sm:pl-0'
                        }`}
                      >
                        <b className="font-disp block text-[1.7rem] leading-none tracking-[-0.03em]">
                          {st.value}
                        </b>
                        <span className="font-mono-och mt-1.5 block text-[0.62rem] leading-[1.6] tracking-[0.1em] text-[var(--muted)] uppercase">
                          {st.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <p className="font-mono-och mt-4.5 mb-0 text-[0.72rem] tracking-[0.08em] text-[var(--dim)] uppercase">
                  SOURCE: {activeIssue.source} · FULL ANATOMY BELOW ↓
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </header>

      <Ticker items={settings?.devTickers || []} dark />

      {/* ANATOMY TABS */}
      <section id="d-anatomy" className="py-16 md:py-22">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <Reveal>
            <SectionHeader
              number="01"
              label="Anatomy of a breakdown"
              title={
                <>
                  This is what members get.{' '}
                  <span className="font-serif-i text-[var(--red2)]">Every week.</span>
                </>
              }
              lede={
                <>
                  Not motivation. Not “10 tips.” One real student, one real result — the story, the
                  pattern underneath it, your 7-day copy, and the exact templates.{' '}
                  <strong className="text-[var(--text)]">
                    Issue {activeIssue?.issueNumber || '#001'} is open below.
                  </strong>
                </>
              }
            />
          </Reveal>

          {publishedList.length > 1 && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <span className="font-mono-och mr-2 text-xs text-[var(--dim)] uppercase">
                Switch issue:
              </span>
              {publishedList.map((iss) => (
                <button
                  key={iss.slug}
                  type="button"
                  onClick={() => selectIssue(iss.slug)}
                  className={cn(
                    'cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-bold transition',
                    activeIssue?.slug === iss.slug
                      ? 'border-[var(--red)] bg-[var(--red)] text-white'
                      : 'border-[var(--line2)] text-[var(--muted)] hover:text-white'
                  )}
                >
                  {iss.issueNumber} — {iss.personName || iss.title}
                </button>
              ))}
            </div>
          )}

          <Tabs.Root value={activeTab} onValueChange={setActiveTab}>
            <Tabs.List
              aria-label="Breakdown anatomy"
              className="flex flex-wrap gap-2 border-b border-[var(--line2)]"
            >
              {[
                ['story', '01', 'The Story'],
                ['pattern', '02', 'The Pattern'],
                ['plan', '03', 'Copy-This 7-Day Plan'],
                ['templates', '04', 'Templates 🔒'],
              ].map(([val, num, label]) => (
                <Tabs.Trigger
                  key={val}
                  value={val}
                  className={cn(
                    'inline-flex min-h-[52px] cursor-pointer items-center gap-2 rounded-t-[10px] border border-b-0 border-transparent px-4 py-3 text-[0.86rem] font-extrabold text-[var(--muted)] transition hover:text-white sm:px-5 sm:text-[0.95rem]',
                    'data-[state=active]:border-[var(--line2)] data-[state=active]:bg-[var(--panel)] data-[state=active]:text-white data-[state=active]:shadow-[inset_0_3px_0_var(--red)]'
                  )}
                >
                  <span className="font-mono-och text-[0.7rem] font-bold text-[var(--red2)]">
                    {num}
                  </span>
                  {label}
                </Tabs.Trigger>
              ))}
            </Tabs.List>

            <div className="rounded-b-[10px] border border-t-0 border-[var(--line2)] bg-[var(--panel)] p-5 sm:p-10">
              <Tabs.Content value="story">
                <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-12">
                  <ol className="relative m-0 list-none p-0 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-[2px] before:bg-gradient-to-b before:from-[var(--red)] before:to-[rgba(232,38,61,0.08)]">
                    {(activeIssue?.storyTimeline || []).map((step, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="relative pb-7.5 pl-14 last:pb-1"
                      >
                        <span className="font-mono-och absolute top-0.5 left-1 grid h-6 w-6 place-items-center rounded-full border-2 border-[var(--red)] bg-[var(--bg)] text-[0.62rem] font-bold text-[var(--red2)]">
                          {step.stepNumber || i + 1}
                        </span>
                        <span className="font-mono-och text-[0.7rem] font-bold tracking-[0.16em] text-[var(--red2)] uppercase">
                          {step.when}
                        </span>
                        <h3 className="font-disp mt-1.5 mb-1.5 text-[1.28rem] font-bold">
                          {step.title}
                        </h3>
                        <p className="m-0 max-w-[42em] text-[var(--muted)]">{step.description}</p>
                      </motion.li>
                    ))}
                  </ol>

                  <aside className="rounded-[10px] border border-[var(--line)] bg-black/30 p-6 lg:sticky lg:top-24">
                    <h3 className="font-disp mt-0 mb-3.5 text-[1.05rem] font-bold">
                      Why this story matters
                    </h3>
                    <ul className="m-0 grid list-none gap-3 p-0 text-[0.93rem] text-[var(--muted)]">
                      {(activeIssue?.whyItMatters || []).map((pt, i) => (
                        <li key={i} className="flex gap-2.5">
                          <span className="flex-none font-black text-[var(--green)]">✓</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </aside>
                </div>
              </Tabs.Content>

              <Tabs.Content value="pattern">
                <div className="grid overflow-hidden rounded-[10px] border border-[var(--line)]">
                  {(activeIssue?.patternFormula || []).map((row, idx) => (
                    <div
                      key={idx}
                      className={`grid grid-cols-1 items-start gap-3 bg-black/25 px-6 py-5.5 sm:grid-cols-[64px_1fr] sm:gap-4.5 ${
                        idx > 0 ? 'border-t border-[var(--line)]' : ''
                      }`}
                    >
                      <span className="font-disp stroke-red text-[1.9rem] leading-none font-extrabold">
                        {row.number}
                      </span>
                      <div>
                        <h3 className="font-disp mt-0 mb-1.5 text-[1.12rem] font-bold">
                          {row.title}
                        </h3>
                        <p className="m-0 max-w-[40em] text-[0.95rem] text-[var(--muted)]">
                          {row.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                {activeIssue?.honestCaveat && (
                  <div className="mt-5.5 rounded-[10px] border border-dashed border-amber-400/50 bg-amber-400/[0.06] px-5.5 py-5 text-[0.96rem] text-[var(--muted)]">
                    <strong className="text-[var(--amber)]">Honest caveats:</strong>{' '}
                    {activeIssue.honestCaveat}
                  </div>
                )}
              </Tabs.Content>

              <Tabs.Content value="plan">
                <div className="mb-5.5 flex flex-wrap items-center justify-between gap-4">
                  <p className="m-0 max-w-[36em] text-[var(--muted)]">
                    <strong className="text-[var(--text)]">Your version, this week.</strong> Tap
                    each day as you finish it — this is the exact shape of the action plan inside
                    every breakdown.
                  </p>
                  <span className="font-mono-och text-[0.78rem] tracking-[0.06em] whitespace-nowrap text-[var(--muted)]">
                    <b className="text-base text-[var(--green)]">{doneCount}</b> /{' '}
                    {actionPlan.length} DAYS DONE
                  </span>
                </div>

                <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--red)] to-[var(--green)]"
                    initial={false}
                    animate={{
                      width: `${actionPlan.length ? (doneCount / actionPlan.length) * 100 : 0}%`,
                    }}
                    transition={{ duration: 0.35 }}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {actionPlan.map((d) => {
                    const done = !!checkedDays[d.day];
                    return (
                      <motion.button
                        key={d.day}
                        type="button"
                        whileTap={{ scale: 0.99 }}
                        aria-pressed={done}
                        onClick={() => toggleDay(d.day)}
                        className={cn(
                          'flex w-full cursor-pointer items-start gap-3.5 rounded-[10px] border bg-black/28 px-4.5 py-4 text-left text-[var(--text)] transition-colors',
                          done
                            ? 'border-[rgba(47,212,140,0.55)]'
                            : 'border-[var(--line)] hover:border-[rgba(255,70,94,0.5)]'
                        )}
                      >
                        <span
                          className={cn(
                            'font-mono-och mt-0.5 flex-none rounded-md px-2.5 py-1.5 text-[0.72rem] font-bold tracking-[0.08em]',
                            done
                              ? 'bg-[var(--green)] text-[#06251a]'
                              : 'bg-[var(--red)] text-white'
                          )}
                        >
                          DAY {d.day}
                        </span>
                        <span className="flex-1">
                          <b
                            className={cn(
                              'font-disp block text-[1.02rem]',
                              done && 'line-through decoration-[rgba(47,212,140,0.6)]'
                            )}
                          >
                            {d.title}
                          </b>
                          <span className="mt-1 block text-[0.9rem] text-[var(--muted)]">
                            {d.description}
                          </span>
                        </span>
                        <span
                          className={cn(
                            'font-mono-och flex-none pt-1 text-[0.68rem] tracking-[0.1em] uppercase',
                            done ? 'text-[var(--green)]' : 'text-[var(--dim)]'
                          )}
                        >
                          {done ? 'Done ✓' : 'Tap when done'}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                <div className="mt-6.5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={downloadChecklist}
                    className="inline-flex min-h-[52px] cursor-pointer items-center gap-2 rounded-full border border-[var(--line2)] bg-transparent px-6 py-3 font-extrabold text-[var(--text)] transition hover:bg-white/6"
                  >
                    <Download className="h-4 w-4" /> Download the 7-Day Checklist (.txt)
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollTo('d-join')}
                    className="inline-flex min-h-[52px] cursor-pointer items-center gap-2 rounded-full bg-[var(--red)] px-6 py-3 font-extrabold text-white transition hover:bg-[var(--red2)]"
                  >
                    Get plans like this weekly →
                  </button>
                </div>
              </Tabs.Content>

              <Tabs.Content value="templates">
                <div className="relative overflow-hidden rounded-[10px] border border-[var(--line)]">
                  <div
                    aria-hidden="true"
                    className="font-mono-och pointer-events-none bg-black/35 p-7 text-[0.86rem] leading-[2.1] text-[var(--muted)] opacity-55 blur-[7px] select-none"
                  >
                    {(activeIssue?.templates || []).map((t, i) => (
                      <div key={i} className="mb-3">
                        <b className="text-[var(--text)]">
                          TEMPLATE 0{i + 1} — {t.title.toUpperCase()}
                        </b>
                        <br />
                        {t.previewSnippet}
                      </div>
                    ))}
                  </div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(480px_260px_at_50%_50%,rgba(10,9,11,0.55),rgba(10,9,11,0.9))] p-7 text-center">
                    <span className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-[var(--red)] text-white">
                      <Lock className="h-6 w-6" />
                    </span>
                    <h3 className="font-disp mt-0 mb-2 text-[1.5rem] font-bold">
                      The exact words are for members.
                    </h3>
                    <p className="mb-5.5 max-w-[30em] text-[var(--muted)]">
                      Founding members get the fill-in-the-blank cold message, the one-line proof
                      follow-up, and the overnight-build brief from Issue{' '}
                      {activeIssue?.issueNumber || '#001'} — plus every template from every future
                      issue.
                    </p>
                    <button
                      type="button"
                      onClick={() => scrollTo('d-join')}
                      className="inline-flex min-h-[52px] cursor-pointer items-center rounded-full bg-[var(--red)] px-6.5 py-3 font-extrabold text-white transition hover:bg-[var(--red2)]"
                    >
                      Unlock with a founding seat →
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                  {(activeIssue?.templates || []).map((tpl, i) => (
                    <div
                      key={i}
                      className="rounded-[10px] border border-[var(--line)] bg-black/25 p-4.5"
                    >
                      <span className="font-mono-och mb-2 block text-[0.68rem] tracking-[0.12em] text-[var(--amber)] uppercase">
                        Template 0{i + 1} · {tpl.isLocked ? 'Locked' : 'Open'}
                      </span>
                      <b className="font-disp mb-1 block">{tpl.title}</b>
                      <span className="text-[0.88rem] text-[var(--muted)]">{tpl.description}</span>
                    </div>
                  ))}
                </div>
              </Tabs.Content>
            </div>
          </Tabs.Root>
        </div>
      </section>

      {/* FOUNDING LIBRARY */}
      <section id="d-library" className="pb-16 md:pb-22">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <Reveal>
            <SectionHeader
              number="02"
              label="The founding library"
              title={
                <>
                  Planned breakdowns,{' '}
                  <span className="font-serif-i text-[var(--red2)]">ready to unlock.</span>
                </>
              }
              lede="The first library we're building. Waitlist members vote on which breakdowns drop in month one — your goals shape the research."
            />
          </Reveal>

          <div className="mb-7 flex flex-wrap gap-2" role="group" aria-label="Filter breakdowns">
            {[
              ['all', 'All'],
              ['internship', 'Internship wins'],
              ['linkedin', 'LinkedIn growth'],
              ['projects', 'Projects & portfolio'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setLibFilter(val)}
                className={cn(
                  'min-h-[46px] cursor-pointer rounded-full border px-4.5 py-2.5 text-[0.9rem] font-extrabold transition',
                  libFilter === val
                    ? 'border-[var(--red)] bg-[var(--red)] text-white'
                    : 'border-[var(--line2)] bg-transparent text-[var(--muted)] hover:text-white'
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="border-t border-[var(--line)]">
            <AnimatePresence mode="popLayout">
              {filteredLibrary.map((item) => (
                <motion.article
                  key={item._id || item.slug}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-1 items-center gap-2 border-b border-[var(--line)] px-1.5 py-6 transition-all hover:bg-white/[0.025] md:grid-cols-[96px_1fr_auto] md:gap-5.5 md:hover:pl-4"
                >
                  <span className="font-mono-och text-[0.82rem] font-bold text-[var(--dim)]">
                    {item.issueNumber}
                  </span>
                  <div>
                    <span className="font-mono-och text-[0.68rem] font-bold tracking-[0.14em] text-[var(--red2)] uppercase">
                      {item.categoryLabel}
                    </span>
                    <h3 className="font-disp mt-1 mb-1.5 text-[1.3rem] leading-[1.15] font-bold">
                      {item.title}
                    </h3>
                    <p className="m-0 max-w-[44em] text-[0.94rem] text-[var(--muted)]">
                      {item.summary}
                    </p>
                  </div>
                  <div className="font-mono-och text-left text-[0.74rem] leading-[1.9] whitespace-nowrap text-[var(--dim)] md:text-right">
                    {item.metaTag}
                    <br />
                    {item.status === 'published' ? (
                      <button
                        type="button"
                        onClick={() => {
                          selectIssue(item.slug);
                          scrollTo('d-anatomy');
                          toast.success(`Loaded ${item.issueNumber} in reader above`);
                        }}
                        className="cursor-pointer rounded-full border border-[rgba(47,212,140,0.45)] bg-[rgba(47,212,140,0.12)] px-3 py-1 font-bold text-[var(--green)] transition hover:bg-[rgba(47,212,140,0.22)]"
                      >
                        ✓ Free Preview — Read now ↑
                      </button>
                    ) : (
                      <span className="text-[var(--amber)]">🔒 Founding library</span>
                    )}
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* PRICING + WAITLIST */}
      <section id="d-pricing" className="pb-16 md:pb-22">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <Reveal>
            <SectionHeader
              number="03"
              label="Founding pricing"
              title={
                <>
                  Less than one pizza.{' '}
                  <span className="font-serif-i text-[var(--red2)]">More useful.</span>
                </>
              }
              lede={
                <>
                  You&apos;re paying for saved research time, patterns and templates —{' '}
                  <strong className="text-[var(--text)]">not a promised internship.</strong>{' '}
                  Waitlist first, payment only when the library opens. If it never opens,
                  you&apos;ve lost nothing.
                </>
              }
            />
          </Reveal>

          <div className="grid grid-cols-1 items-start gap-9 lg:grid-cols-[1.1fr_0.9fr] lg:gap-13">
            <Reveal>
              <div className="overflow-hidden rounded-[10px] border border-[var(--line)]">
                {(settings?.devValueStack || []).map((row, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between gap-5 bg-[var(--panel)] px-6 py-5 ${
                      idx > 0 ? 'border-t border-[var(--line)]' : ''
                    }`}
                  >
                    <div>
                      <b className="font-disp block text-[1.05rem]">{row.title}</b>
                      <span className="text-[0.9rem] text-[var(--muted)]">{row.description}</span>
                    </div>
                    <span className="font-mono-och text-right text-[0.74rem] font-bold tracking-[0.1em] whitespace-nowrap text-[var(--red2)] uppercase">
                      {row.frequency}
                    </span>
                  </div>
                ))}
                <div className="flex flex-wrap items-center justify-between gap-5 bg-gradient-to-br from-[#2a0f18] to-[#17101c] p-6">
                  <div>
                    <span className="font-disp text-[2.6rem] leading-none font-extrabold tracking-[-0.04em]">
                      {inr(devPrice)}
                      <small className="text-[1rem] tracking-normal text-[var(--muted)]">
                        {' '}
                        / month
                      </small>
                    </span>
                    <p className="mt-1.5 mb-0 text-[0.92rem] text-[var(--muted)]">
                      Founding price, locked in for waitlist members. Public price rises after the
                      founding cohort.
                    </p>
                  </div>
                  <StatusChip>No payment today</StatusChip>
                </div>
              </div>

              <div className="mt-3.5 grid grid-cols-3 gap-3">
                <div className="rounded-[10px] border border-[var(--line)] bg-white/[0.02] p-4.5 text-center">
                  <b className="font-disp block text-2xl tracking-[-0.02em]">
                    ≈{inr(Math.round(devPrice / 30))}
                  </b>
                  <span className="font-mono-och mt-1.5 block text-[0.64rem] tracking-[0.1em] text-[var(--muted)] uppercase">
                    Per day
                  </span>
                </div>
                <div className="rounded-[10px] border border-[var(--line)] bg-white/[0.02] p-4.5 text-center">
                  <b className="font-disp block text-2xl tracking-[-0.02em]">
                    ≈{inr(Math.round(devPrice / 4))}
                  </b>
                  <span className="font-mono-och mt-1.5 block text-[0.64rem] tracking-[0.1em] text-[var(--muted)] uppercase">
                    Per weekly breakdown
                  </span>
                </div>
                <div className="rounded-[10px] border border-[var(--line)] bg-white/[0.02] p-4.5 text-center">
                  <b className="font-disp block text-2xl tracking-[-0.02em]">₹0</b>
                  <span className="font-mono-och mt-1.5 block text-[0.64rem] tracking-[0.1em] text-[var(--muted)] uppercase">
                    To join the waitlist
                  </span>
                </div>
              </div>
            </Reveal>

            {/* WAITLIST FORM */}
            <Reveal delay={0.08}>
              <div
                id="d-join"
                className="rounded-xl border border-[rgba(255,70,94,0.45)] bg-gradient-to-b from-[var(--panel2)] to-[var(--panel)] p-7 sm:p-8 lg:sticky lg:top-24"
              >
                <p className="eyebrow">Founding waitlist</p>
                <h3 className="font-disp mt-2.5 mb-1.5 text-[1.6rem] font-bold">
                  Reserve your founding seat
                </h3>
                <p className="mb-5.5 text-[0.96rem] text-[var(--muted)]">
                  Free to join. Founding members lock {inr(devPrice)}/month for as long as they stay
                  — before the public price goes up.
                </p>

                <form onSubmit={handleWaitlistSubmit} noValidate>
                  <div className="mb-3.5">
                    <label
                      htmlFor="d-name1"
                      className="font-mono-och mb-1.5 block text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase"
                    >
                      Your name
                    </label>
                    <input
                      id="d-name1"
                      type="text"
                      value={wName}
                      onChange={(e) => setWName(e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className="min-h-[52px] w-full rounded-[10px] border border-[var(--line2)] bg-[#0b0a0f] px-4 py-3 text-[var(--text)] outline-none placeholder:text-[#5c5563] focus:border-[var(--red2)] focus:ring-3 focus:ring-[rgba(232,38,61,0.22)]"
                    />
                  </div>
                  <div className="mb-3.5">
                    <label
                      htmlFor="d-email1"
                      className="font-mono-och mb-1.5 block text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase"
                    >
                      Email address
                    </label>
                    <input
                      id="d-email1"
                      type="email"
                      required
                      value={wEmail}
                      onChange={(e) => setWEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="min-h-[52px] w-full rounded-[10px] border border-[var(--line2)] bg-[#0b0a0f] px-4 py-3 text-[var(--text)] outline-none placeholder:text-[#5c5563] focus:border-[var(--red2)] focus:ring-3 focus:ring-[rgba(232,38,61,0.22)]"
                    />
                  </div>
                  <div className="mb-4">
                    <label
                      htmlFor="d-goal1"
                      className="font-mono-och mb-1.5 block text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase"
                    >
                      I&apos;m mainly here for
                    </label>
                    <select
                      id="d-goal1"
                      value={wGoal}
                      onChange={(e) => setWGoal(e.target.value)}
                      className="min-h-[52px] w-full rounded-[10px] border border-[var(--line2)] bg-[#0b0a0f] px-4 py-3 text-[var(--text)] outline-none focus:border-[var(--red2)] focus:ring-3 focus:ring-[rgba(232,38,61,0.22)]"
                    >
                      <option>Landing an internship</option>
                      <option>Growing on LinkedIn</option>
                      <option>Building hire-worthy projects</option>
                      <option>A portfolio that gets replies</option>
                      <option>All of it</option>
                    </select>
                  </div>

                  <motion.button
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.99 }}
                    disabled={wSubmitting}
                    type="submit"
                    className="inline-flex min-h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--red)] px-6 py-3.5 font-extrabold text-white transition hover:bg-[var(--red2)] disabled:opacity-60"
                  >
                    {wSubmitting ? 'Saving your seat...' : 'Save my founding spot →'}
                  </motion.button>

                  {wError && (
                    <div className="mt-4 rounded-[10px] border border-[rgba(255,70,94,0.45)] bg-[var(--red-soft)] p-4 text-[0.93rem] text-[#ffc2ca]">
                      {wError}
                    </div>
                  )}

                  {wResult && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 rounded-[10px] border border-[rgba(47,212,140,0.4)] bg-[rgba(47,212,140,0.09)] p-4 text-[0.93rem] text-[#c2f5de]"
                    >
                      <div className="flex items-center gap-2 font-bold">
                        <Check className="h-4 w-4 text-[var(--green)]" />
                        {wResult.alreadyJoined ? 'Spot updated!' : "You're on the founding waitlist!"}
                      </div>
                      <p className="mt-1 mb-0 text-xs text-[#c2f5de]/90">
                        Saved for <strong>{wResult.entry?.email}</strong> ({wResult.entry?.goal}).
                        Founding rate locked at {inr(devPrice)}/month.
                      </p>
                    </motion.div>
                  )}
                </form>

                <div className="mt-4 space-y-2 rounded-lg border border-[var(--line)] bg-black/30 p-3.5 text-[0.82rem] leading-relaxed text-[var(--muted)]">
                  <div>
                    <strong className="text-[var(--text)]">Launch timing:</strong> Founding cohort
                    opens in January or as soon as the first 50 seats fill.
                  </div>
                  <div>
                    <strong className="text-[var(--text)]">What happens next:</strong> Your seat
                    is recorded right away, and Karan sends a personal confirmation email with early
                    access before launch — ₹0 charged today.
                  </div>
                  <div>
                    <strong className="text-[var(--text)]">Privacy:</strong> Your email stays only
                    with Karan. No spam, no sharing, unsubscribe anytime.
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FIT CHECK */}
      <section className="pb-16 md:pb-22">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <Reveal>
            <SectionHeader
              number="04"
              label="Fit check"
              title={
                <>
                  Who this is for.{' '}
                  <span className="font-serif-i text-[var(--red2)]">And who it isn&apos;t.</span>
                </>
              }
            />
          </Reveal>
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-[10px] border border-[rgba(47,212,140,0.35)] bg-gradient-to-br from-[#12241b] to-[#0e1210] p-8">
                <h3 className="font-disp mt-0 mb-5 text-[1.5rem] font-bold">✓ Join if…</h3>
                <ul className="m-0 grid list-none gap-3.5 p-0 text-[var(--muted)]">
                  {[
                    ['You can code but feel ', 'invisible', ' — no replies, no referrals, no interview calls.'],
                    ["You're preparing for ", 'internship or placement season', ' and want patterns, not platitudes.'],
                    ["You'd rather ", 'copy what worked', ' for a real student than guess for six months.'],
                    ['You want ', 'templates you’ll actually send', ' — outreach, hooks, follow-ups.'],
                  ].map(([a, b, c], idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-full bg-[rgba(47,212,140,0.16)] text-xs font-black text-[var(--green)]">
                        ✓
                      </span>
                      <span>
                        {a}
                        <strong className="text-[var(--text)]">{b}</strong>
                        {c}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="h-full rounded-[10px] border border-[rgba(255,70,94,0.3)] bg-gradient-to-br from-[#241016] to-[#120d10] p-8">
                <h3 className="font-disp mt-0 mb-5 text-[1.5rem] font-bold">✕ Skip if…</h3>
                <ul className="m-0 grid list-none gap-3.5 p-0 text-[var(--muted)]">
                  {[
                    ['You want a ', 'guaranteed internship', '. Nobody honest sells that. Especially not me.'],
                    ['You want a coding course. This is ', 'research on getting noticed', ', not DSA lectures.'],
                    ["You won't do the ", 'weekly action plan', '. Reading alone changes nothing.'],
                    ['You need a guru with a logo wall. ', "I'm a student in the same race", ' — that’s the point.'],
                  ].map(([a, b, c], idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-full bg-[var(--red-soft)] text-xs font-black text-[var(--red2)]">
                        ✕
                      </span>
                      <span>
                        {a}
                        <strong className="text-[var(--text)]">{b}</strong>
                        {c}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FOUNDER BIO */}
      <section id="d-founder" className="pb-16 md:pb-22">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-start gap-8 px-5 sm:px-6 md:grid-cols-[280px_1fr] md:gap-13">
          <Reveal>
            <div className="max-w-[340px] -rotate-2 rounded-[10px] border border-[var(--line2)] bg-[var(--panel)] p-6.5 md:sticky md:top-24">
              <div
                aria-hidden="true"
                className="font-mono-och mb-4.5 grid h-[170px] place-items-center rounded-lg bg-gradient-to-br from-[var(--red2)] to-[#4a0812] text-[2.6rem] font-bold text-white"
              >
                &lt;K/&gt;
              </div>
              <b className="font-disp block text-[1.25rem]">{founder.name || 'Karan OCH'}</b>
              <span className="mt-1 block text-[0.9rem] text-[var(--muted)]">
                {founder.subtitle || '3rd-year B.Tech CS · full-stack MERN developer'}
              </span>
              <span className="font-mono-och mt-3.5 block text-[0.68rem] tracking-[0.14em] text-[var(--red2)] uppercase">
                {founder.statusLine || 'Status: chasing internship #1, in public'}
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="eyebrow">Who&apos;s building this — honestly</p>
            <h2 className="font-disp my-4 text-[clamp(2rem,4.6vw,3.3rem)] leading-[1.03] font-extrabold">
              {founder.headline || "Hi, I'm Karan. I don't have an internship yet."}
            </h2>
            <p className="mb-4 max-w-[38em] text-[1.05rem] text-[var(--muted)]">
              I&apos;m not a guru and I&apos;m not teaching from success. I&apos;m in the same
              placement race you are — which is exactly why this exists.
            </p>
            <blockquote className="font-serif-i my-6.5 max-w-[30em] border-l-4 border-[var(--red)] bg-[rgba(232,38,61,0.07)] px-7 py-6.5 text-[1.32rem] leading-[1.45] text-[var(--text)]">
              {founder.quote}
            </blockquote>
            <p className="mb-4 max-w-[38em] text-[1.05rem] text-[var(--muted)]">
              Members pay for{' '}
              <strong className="text-[var(--text)]">
                saved research time, patterns and templates
              </strong>{' '}
              — hours of studying, distilled, with sources as proof. Not for a promised result.
            </p>
            <p className="eyebrow mb-3 text-[var(--dim)]">
              Proof of building (not of being hired)
            </p>
            <ul className="m-0 mb-5 flex list-none flex-wrap gap-2 p-0">
              {['pulseFitX', 'KenOS', 'XORA', 'Cara', 'ohiocodehunter.com'].map((item) => (
                <li
                  key={item}
                  className="rounded-full border border-[var(--line2)] px-4 py-2 text-[0.88rem] font-bold text-[var(--text)]"
                >
                  {item}
                </li>
              ))}
            </ul>
            <div className="max-w-[44em] rounded-[10px] border border-[var(--line)] bg-white/[0.02] p-6">
              <p className="font-disp mt-0 mb-2 text-[1.12rem] font-extrabold">
                {founder.objectionQ}
              </p>
              <p className="m-0 text-[var(--muted)]">{founder.objectionA}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="d-faq" className="pb-16 md:pb-22">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <Reveal>
            <SectionHeader number="05" label="Questions" title="Before you join" />
          </Reveal>
          <FaqAccordion faqs={settings?.devFaqs || []} />
        </div>
      </section>

      {/* FINAL */}
      <div className="border-t border-[var(--line)] bg-[radial-gradient(720px_400px_at_50%_118%,rgba(232,38,61,0.34),transparent_65%),var(--bg2)] py-20 text-center md:py-24">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <StatusChip>Founding seats are waitlist-only</StatusChip>
          <h2 className="font-disp mx-auto my-5 max-w-[14em] text-[clamp(2.4rem,6.4vw,4.5rem)] leading-none font-extrabold">
            Your next message could be the one that{' '}
            <span className="font-serif-i text-[var(--red2)]">gets a reply.</span>
          </h2>
          <p className="mx-auto mb-8 max-w-[34em] text-[1.1rem] text-[var(--muted)]">
            Join the waitlist free, read Issue {activeIssue?.issueNumber || '#001'} above, and be
            first in when doors open at {inr(devPrice)}/month.
          </p>
          <button
            type="button"
            onClick={() => scrollTo('d-join')}
            className="inline-flex min-h-[54px] cursor-pointer items-center justify-center rounded-full bg-[var(--red)] px-7 py-3.5 font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-[var(--red2)]"
          >
            Reserve my founding seat →
          </button>
        </div>
      </div>

      {/* CROSS LINK */}
      <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-6">
        <div className="relative flex flex-wrap items-center justify-between gap-7 overflow-hidden rounded-lg border border-[rgba(255,70,94,0.4)] bg-gradient-to-br from-[#221118] to-[var(--panel)] p-7 sm:p-10">
          <span
            aria-hidden="true"
            className="font-disp pointer-events-none absolute -top-7 right-4 text-[9rem] font-extrabold text-[rgba(255,70,94,0.1)]"
          >
            ↗
          </span>
          <div className="relative z-10">
            <p className="eyebrow">Also from Karan OCH</p>
            <h2 className="font-disp my-2.5 max-w-[16em] text-[clamp(1.7rem,3.6vw,2.5rem)] leading-[1.05] font-extrabold">
              Need the portfolio page itself?
            </h2>
            <p className="m-0 max-w-[36em] text-[var(--muted)]">
              Dev Breakdowns shows the patterns. If you want your own hireable portfolio website
              built for you — custom, mobile-first, from{' '}
              {inr(portfolioBasePrice, portfolioCurrency)} — that&apos;s the Portfolio Service.
            </p>
          </div>
          <Link
            to="/portfolio-service"
            className="relative z-10 inline-flex min-h-[54px] items-center justify-center rounded-full bg-[var(--red)] px-6.5 py-3.5 font-extrabold text-white no-underline transition hover:bg-[var(--red2)]"
          >
            Open Portfolio Service →
          </Link>
        </div>
      </div>

      {/* STICKY BOTTOM CTA (MOBILE + DESKTOP) */}
      <div className="fixed right-0 bottom-0 left-0 z-40 flex items-center justify-between gap-4 border-t border-[var(--line2)] bg-[rgba(10,9,11,0.94)] px-4 py-3 backdrop-blur-md md:right-auto md:bottom-4 md:left-1/2 md:w-auto md:min-w-[540px] md:-translate-x-1/2 md:rounded-full md:border md:px-5 md:py-2.5 md:shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
        <div className="leading-tight">
          <b className="font-disp block text-[1.1rem]">{inr(devPrice)}/mo</b>
          <span className="font-mono-och text-[0.6rem] tracking-[0.1em] text-[var(--muted)] uppercase">
            Founding · waitlist free
          </span>
        </div>
        <button
          type="button"
          onClick={() => scrollTo('d-join')}
          className="flex-1 cursor-pointer rounded-full bg-[var(--red)] px-6 py-3 text-center text-sm font-extrabold text-white transition hover:bg-[var(--red2)] md:flex-none"
        >
          Reserve founding seat →
        </button>
      </div>
    </main>
  );
}
