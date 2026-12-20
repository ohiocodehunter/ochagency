import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useSiteData } from '../context/DataContext';
import { Reveal, SectionHeader, StatusChip, Ticker } from '../components/MotionPrimitives';
import { HomeQuiz } from '../components/HomeQuiz';
import { SeoHead } from '../components/SeoHead';
import { inr } from '../lib/utils';

export function HomePage() {
  const { breakdowns, portfolioService, settings } = useSiteData();

  const featured =
    breakdowns.find((b) => b.isFeatured) || breakdowns[0];

  const devPrice = settings?.devMonthlyPrice ?? 499;
  const basePrice = portfolioService?.basePrice ?? 7999;
  const portfolioCurrency = portfolioService?.currencySymbol || '₹';
  const proofCells = settings?.proofCells || [];

  const seo = settings?.seo || {};
  const siteOrigin =
    seo.siteUrl?.trim().replace(/\/+$/, '') ||
    (typeof window !== 'undefined' ? window.location.origin : '');

  const homeJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        name: settings?.brandName || 'Karan OCH',
        url: siteOrigin || 'https://ohiocodehunter.com',
        sameAs: [
          settings?.githubUrl || 'https://github.com/ohiocodehunter',
          settings?.linkedinUrl || 'https://www.linkedin.com/in/ohiocodehunter',
          settings?.twitterUrl || 'https://x.com/ohiocodehunter',
        ].filter(Boolean),
        jobTitle: 'Full-Stack MERN Developer & Studio Founder',
      },
      {
        '@type': 'WebSite',
        name: settings?.brandName || 'Karan OCH Studio',
        url: siteOrigin || 'https://ohiocodehunter.com',
        description: seo.homeDescription || seo.defaultDescription,
      },
      {
        '@type': 'ProfessionalService',
        name: `${settings?.brandName || 'Karan OCH'} Studio`,
        url: siteOrigin || 'https://ohiocodehunter.com',
        email: settings?.contactEmail || 'evercoderbykaran@gmail.com',
        priceRange: `${inr(devPrice)} – ${inr(basePrice, portfolioCurrency)}+`,
        areaServed: 'Worldwide',
      },
    ],
  };

  return (
    <main aria-label="Home">
      <SeoHead
        title={seo.homeTitle || seo.defaultTitle}
        description={seo.homeDescription || seo.defaultDescription}
        canonicalPath="/"
        jsonLd={homeJsonLd}
      />
      <Ticker items={settings?.homeTickers || []} />

      {/* HERO */}
      <header className="relative overflow-hidden pt-14 md:pt-16">
        <div
          aria-hidden="true"
          className="font-disp stroke-ghost pointer-events-none absolute -top-[4%] -right-[2%] text-[clamp(10rem,26vw,24rem)] leading-none font-extrabold select-none"
        >
          OCH
        </div>

        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <StatusChip>Karan OCH · 3rd-year CS · building in public</StatusChip>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="font-disp relative my-6 max-w-[11em] text-[clamp(2.9rem,8.4vw,6.4rem)] leading-[0.97] font-extrabold"
          >
            Invisible is <span className="font-serif-i text-[1.04em] text-[var(--red2)]">expensive.</span>
            <br />
            Get noticed.{' '}
            <span className="glitch" data-text="Get hired.">
              Get hired.
            </span>
          </motion.h1>

          <div className="relative mb-13 grid grid-cols-1 items-end gap-5 md:grid-cols-[1.2fr_0.8fr] md:gap-10">
            <p className="m-0 max-w-[34em] text-[1.14rem] text-[var(--muted)]">
              I&apos;m Karan — a full-stack MERN developer with{' '}
              <strong className="text-[var(--text)]">no internship yet</strong>, studying the
              students who landed one and building the pages that get students noticed. Two offers.
              One goal:{' '}
              <strong className="text-[var(--text)]">your work, seen by the right people.</strong>
            </p>
            <div className="font-mono-och text-[0.78rem] leading-[2] tracking-[0.04em] text-[var(--dim)]">
              CURRENTLY
              <br />
              <b className="text-[var(--text)]">→</b> Publishing Dev Breakdowns{' '}
              {featured?.issueNumber || '#001'}
              <br />
              <b className="text-[var(--text)]">→</b> Booking portfolio builds
              <br />
              <b className="text-[var(--text)]">→</b> Applying the patterns myself
            </div>
          </div>

          {/* SPLIT CHOICE */}
          <div className="flex flex-col items-stretch gap-3.5 md:flex-row">
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="flex flex-1 transition-[flex] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] md:hover:flex-[1.35]"
            >
              <Link
                to="/dev-breakdowns"
                className="group relative flex min-h-[460px] w-full flex-col overflow-hidden rounded-[10px] border border-[var(--line2)] bg-gradient-to-br from-[#231019] to-[#120d12] p-7 no-underline transition-colors hover:border-[rgba(255,70,94,0.6)] sm:p-8"
              >
                <span className="font-mono-och text-[0.74rem] font-bold tracking-[0.2em] text-[var(--red2)] uppercase">
                  Door 01 — Learn the pattern
                </span>
                <h2 className="font-disp mt-4 mb-3.5 max-w-[9em] text-[clamp(1.9rem,3.6vw,2.8rem)] leading-[1.02] font-extrabold">
                  Learn how they{' '}
                  <span className="font-serif-i text-[var(--red2)]">landed it.</span>
                </h2>
                <p className="mb-5.5 max-w-[30em] text-[1rem] text-[var(--muted)]">
                  Every week I dissect one student developer who got the internship — their posts,
                  portfolio, outreach and timeline, with sources — and hand you the copy-this
                  version.
                </p>
                <div className="font-mono-och mt-auto overflow-hidden rounded-lg border border-[var(--line)] bg-black/40 p-4.5 text-[0.78rem] leading-[1.9] text-[var(--muted)]">
                  <span className="text-[var(--red2)]">
                    BREAKDOWN {featured?.issueNumber || '#001'}
                  </span>{' '}
                  · {(featured?.personName || 'NINAD NAIK').toUpperCase()}
                  <br />
                  100+ cold messages → <b className="text-[var(--text)]">founder call</b>
                  <br />
                  3 days silence → <b className="text-[var(--text)]">built proof overnight</b>
                  <br />1 line sent → <span className="text-[var(--green)]">internship landed ✓</span>
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <b className="font-disp text-[2rem] tracking-[-0.03em]">{inr(devPrice)}</b>
                    <span className="font-mono-och block text-[0.66rem] tracking-[0.12em] text-[var(--muted)] uppercase">
                      / month founding · waitlist free
                    </span>
                  </div>
                  <span className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[var(--red)] px-5.5 py-3 font-extrabold text-white transition group-hover:bg-[var(--red2)]">
                    Open Dev Breakdowns <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="flex flex-1 transition-[flex] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] md:hover:flex-[1.35]"
            >
              <Link
                to="/portfolio-service"
                className="group relative flex min-h-[460px] w-full flex-col overflow-hidden rounded-[10px] border border-[var(--line2)] bg-gradient-to-br from-[#17131d] to-[#0e0c12] p-7 no-underline transition-colors hover:border-[rgba(255,70,94,0.6)] sm:p-8"
              >
                <span className="font-mono-och text-[0.74rem] font-bold tracking-[0.2em] text-[var(--red2)] uppercase">
                  Door 02 — Get the page built
                </span>
                <h2 className="font-disp mt-4 mb-3.5 max-w-[9em] text-[clamp(1.9rem,3.6vw,2.8rem)] leading-[1.02] font-extrabold">
                  Get a portfolio that gets you{' '}
                  <span className="font-serif-i text-[var(--red2)]">noticed.</span>
                </h2>
                <p className="mb-5.5 max-w-[30em] text-[1rem] text-[var(--muted)]">
                  A custom, mobile-first portfolio website for students and creators — your
                  projects, story and links on one link that makes you look hireable everywhere you
                  paste it.
                </p>
                <div className="font-mono-och mt-auto overflow-hidden rounded-lg border border-[var(--line)] bg-black/40 p-4.5 text-[0.78rem] leading-[1.9] text-[var(--muted)]">
                  <span className="text-[var(--red2)]">YOURNAME.DEV</span> · LIVE PREVIEW
                  <br />
                  Projects <b className="text-[var(--text)]">▸</b> About{' '}
                  <b className="text-[var(--text)]">▸</b> Resume{' '}
                  <b className="text-[var(--text)]">▸</b> Contact
                  <br />
                  Recruiter scan time: <b className="text-[var(--text)]">30 seconds</b>
                  <br />
                  Status: <span className="text-[var(--green)]">ready to share ✓</span>
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <b className="font-disp text-[2rem] tracking-[-0.03em]">
                      {inr(basePrice, portfolioCurrency)}
                    </b>
                    <span className="font-mono-och block text-[0.66rem] tracking-[0.12em] text-[var(--muted)] uppercase">
                      starting / site · fixed quote first
                    </span>
                  </div>
                  <span className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[var(--red)] px-5.5 py-3 font-extrabold text-white transition group-hover:bg-[var(--red2)]">
                    Open Portfolio Service <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </motion.div>
          </div>

          {/* PROOF STRIP */}
          <div
            aria-label="Proof, honestly stated"
            className="mt-16 grid grid-cols-2 border-y border-[var(--line)] lg:grid-cols-5"
          >
            {proofCells.map((cell, idx) => (
              <div
                key={idx}
                className={`border-t border-[var(--line)] px-5 py-7 lg:border-t-0 ${
                  idx > 0 ? 'lg:border-l' : ''
                } ${idx % 2 === 1 ? 'border-l lg:border-l' : ''} ${
                  idx === proofCells.length - 1 ? 'col-span-2 lg:col-span-1' : ''
                }`}
              >
                <div className="font-disp text-[2.4rem] leading-none font-extrabold tracking-[-0.04em]">
                  {cell.number}
                  {cell.emphasis && (
                    <em className="not-italic text-[var(--red2)]">{cell.emphasis}</em>
                  )}
                </div>
                <div className="font-mono-och mt-2.5 text-[0.68rem] leading-[1.7] tracking-[0.12em] text-[var(--muted)] uppercase">
                  {cell.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* QUIZ */}
      <section className="py-16 md:py-22">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-start gap-8 px-5 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <Reveal>
            <p className="eyebrow">60-second routing</p>
            <h2 className="font-disp mt-3.5 mb-4 text-[clamp(2.1rem,5vw,3.5rem)] leading-[1.02] font-extrabold">
              Which one
              <br />
              are <span className="font-serif-i text-[var(--red2)]">you?</span>
            </h2>
            <p className="max-w-[38em] text-[1.06rem] text-[var(--muted)]">
              Most students don&apos;t need both on day one. Answer three honest questions and
              I&apos;ll point you at the door that fixes your actual bottleneck first.
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <HomeQuiz />
          </Reveal>
        </div>
      </section>

      {/* MANIFESTO */}
      <section className="bg-[var(--paper)] py-16 text-[#17121a] md:py-22">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[190px_1fr] md:gap-8">
            <div className="font-mono-och border-t-2 border-[var(--red)] pt-3.5 text-[0.78rem] font-bold tracking-[0.18em] text-[#8a7f8c] uppercase">
              <b className="font-disp mr-2.5 inline text-2xl leading-none tracking-[-0.04em] text-[#17121a] md:mr-0 md:mb-1.5 md:block md:text-[2.6rem]">
                01
              </b>
              The honest pitch
            </div>
            <div>
              <Reveal>
                <p className="font-disp m-0 max-w-[22em] text-[clamp(1.85rem,4.6vw,3.3rem)] leading-[1.16] font-bold tracking-[-0.025em]">
                  “I don&apos;t have an internship yet. So I study the students who{' '}
                  <span className="font-serif-i text-[var(--red)]">did</span> land one — and I
                  build like my own offer depends on it.{' '}
                  <u className="decoration-[var(--red)] decoration-[3px] underline-offset-[6px]">
                    Because it does.
                  </u>
                  ”
                </p>
              </Reveal>
              <div className="mt-14 grid grid-cols-1 border-t border-[#17121a]/18 md:grid-cols-3">
                <div className="border-b border-[#17121a]/14 py-6 md:border-r md:border-b-0 md:pr-6">
                  <span className="font-mono-och text-[0.72rem] font-bold tracking-[0.16em] text-[var(--red)]">
                    RESEARCH, NOT GURU
                  </span>
                  <h3 className="font-disp mt-2 mb-2 text-[1.12rem] font-bold">
                    Patterns with sources
                  </h3>
                  <p className="m-0 text-[0.97rem] text-[#554a58]">
                    Every breakdown names the person, links the proof, and separates what worked
                    from what was luck. You can check everything.
                  </p>
                </div>
                <div className="border-b border-[#17121a]/14 py-6 md:border-r md:border-b-0 md:px-6">
                  <span className="font-mono-och text-[0.72rem] font-bold tracking-[0.16em] text-[var(--red)]">
                    PROOF OF BUILDING
                  </span>
                  <h3 className="font-disp mt-2 mb-2 text-[1.12rem] font-bold">Judge the work</h3>
                  <p className="m-0 text-[0.97rem] text-[#554a58]">
                    pulseFitX, KenOS, XORA, Cara and ohiocodehunter.com are live. That&apos;s the
                    standard your portfolio gets built to.
                  </p>
                </div>
                <div className="py-6 md:pl-6">
                  <span className="font-mono-och text-[0.72rem] font-bold tracking-[0.16em] text-[var(--red)]">
                    NO GUARANTEES
                  </span>
                  <h3 className="font-disp mt-2 mb-2 text-[1.12rem] font-bold">
                    Straight talk only
                  </h3>
                  <p className="m-0 text-[0.97rem] text-[#554a58]">
                    Nobody can promise you an internship or clients. What I sell is saved research
                    time, templates, and a page worth sharing.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMPOUNDING FLOW */}
      <section className="py-16 md:py-22">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <Reveal>
            <SectionHeader
              number="02"
              label="How it compounds"
              title={
                <>
                  Learn it. Build it. <span className="font-serif-i text-[var(--red2)]">Show it.</span>{' '}
                  Send it.
                </>
              }
              lede="The two offers are one loop. Breakdowns teach the moves; the portfolio is where the moves point."
            />
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-1 overflow-hidden rounded-[10px] border border-[var(--line)] lg:grid-cols-5">
              {[
                ['STEP 01', '→', 'Study a winner', 'One real student, one real result, dissected weekly in Dev Breakdowns.'],
                ['STEP 02', '→', 'Copy the pattern', 'Hooks, outreach scripts and 7-day plans turn research into your next post.'],
                ['STEP 03', '→', 'Build the proof', 'Ship a project worth talking about — scoped like the breakdowns teach.'],
                ['STEP 04', '→', 'House it on a link', 'Your portfolio page makes the proof scannable in 30 seconds, anywhere.'],
                ['STEP 05', '↺', 'Send it with intent', 'Outreach that points to proof — not “just checking in.” Then repeat.'],
              ].map(([step, arr, title, desc], idx) => (
                <div
                  key={step}
                  className={`relative bg-[var(--panel)] p-6 pb-8 ${
                    idx > 0 ? 'border-t border-[var(--line)] lg:border-t-0 lg:border-l' : ''
                  }`}
                >
                  <span className="font-mono-och text-[0.78rem] font-bold tracking-[0.14em] text-[var(--red2)]">
                    {step}
                  </span>
                  <span className="font-mono-och absolute top-6 right-4 rotate-90 text-[var(--dim)] lg:rotate-0">
                    {arr}
                  </span>
                  <h3 className="font-disp mt-3.5 mb-2 text-[1.14rem] leading-tight font-bold">
                    {title}
                  </h3>
                  <p className="m-0 text-[0.9rem] text-[var(--muted)]">{desc}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* FEATURED ISSUE DOSSIER */}
      {featured && (
        <section className="pb-20">
          <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-9 px-5 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
            <Reveal>
              <p className="eyebrow">Latest issue · free to read here</p>
              <h2 className="font-disp my-4 text-[clamp(2.1rem,4.8vw,3.4rem)] leading-[1.02] font-extrabold">
                {featured.headline || featured.title}
              </h2>
              <p className="mb-6 max-w-[32em] text-[1.06rem] text-[var(--muted)]">
                {featured.summary}
              </p>
              <Link
                to="/dev-breakdowns"
                className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-[var(--red)] px-6.5 py-3.5 font-extrabold text-white no-underline transition hover:-translate-y-0.5 hover:bg-[var(--red2)]"
              >
                Read the anatomy of {featured.issueNumber} →
              </Link>
            </Reveal>

            <Reveal delay={0.1}>
              <motion.div
                whileHover={{ rotate: 0, scale: 1.01 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className="overflow-hidden rounded-[10px] border border-[var(--line2)] bg-[var(--panel)] shadow-[0_40px_90px_rgba(0,0,0,0.55)] lg:rotate-[1.4deg]"
              >
                <div className="font-mono-och flex flex-wrap justify-between gap-3 border-b border-[var(--line)] px-5 py-3.5 text-[0.74rem] tracking-[0.12em] text-[var(--muted)] uppercase">
                  <span>
                    <b className="text-[var(--red2)]">Dev Breakdowns</b> · Issue{' '}
                    {featured.issueNumber}
                  </span>
                  <span>Source: {featured.source || 'Public post'}</span>
                </div>
                <div className="p-6.5">
                  <h3 className="font-disp mb-1.5 text-[1.5rem] leading-[1.15] font-bold">
                    {featured.title}
                  </h3>
                  <p className="mb-5 text-[0.95rem] text-[var(--muted)]">
                    The pattern: personalised volume earns the conversation. Silence is where most
                    people send a nudge. Winners send evidence.
                  </p>
                  {featured.stats?.length > 0 && (
                    <div className="grid grid-cols-2 border-t border-[var(--line)] sm:grid-cols-4">
                      {featured.stats.map((st, idx) => (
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
                </div>
              </motion.div>
            </Reveal>
          </div>
        </section>
      )}

      {/* FINAL CTA */}
      <div className="border-t border-[var(--line)] bg-[radial-gradient(760px_420px_at_85%_115%,rgba(232,38,61,0.32),transparent_65%),var(--bg2)] py-20 md:py-24">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <p className="eyebrow">Pick your door</p>
          <h2 className="font-disp my-4 max-w-[12em] text-[clamp(2.5rem,7vw,5rem)] leading-[0.98] font-extrabold">
            Your work is already good.{' '}
            <span className="font-serif-i text-[var(--red2)]">Make it seen.</span>
          </h2>
          <p className="mb-8 max-w-[34em] text-[1.1rem] text-[var(--muted)]">
            Join the Dev Breakdowns founding waitlist for free, or build a two-minute brief for
            your portfolio site. Either way, you stop being invisible this week.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/dev-breakdowns"
              className="inline-flex min-h-[54px] items-center justify-center rounded-full bg-[var(--red)] px-6.5 py-3.5 font-extrabold text-white no-underline transition hover:-translate-y-0.5 hover:bg-[var(--red2)]"
            >
              Dev Breakdowns — {inr(devPrice)}/mo →
            </Link>
            <Link
              to="/portfolio-service"
              className="inline-flex min-h-[54px] items-center justify-center rounded-full border border-[var(--line2)] px-6.5 py-3.5 font-extrabold text-[var(--text)] no-underline transition hover:bg-white/6"
            >
              Portfolio Service — from {inr(basePrice, portfolioCurrency)} →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
