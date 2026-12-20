import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Copy, Check, Send, ExternalLink, Mail, Linkedin, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useSiteData } from '../context/DataContext';
import { Reveal, SectionHeader, StatusChip, Ticker } from '../components/MotionPrimitives';
import { FaqAccordion } from '../components/FaqAccordion';
import { SeoHead } from '../components/SeoHead';
import { apiRequest } from '../lib/api';
import { cn, copyText, inr } from '../lib/utils';

export function PortfolioServicePage() {
  const { portfolioService, projects, settings } = useSiteData();
  const svc = portfolioService || {};
  const basePrice = svc.basePrice != null ? Number(svc.basePrice) : 7999;
  const currency = svc.currencySymbol || '₹';
  const price = (n) => inr(n, currency);

  // Mock preview state
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [mockTheme, setMockTheme] = useState('crimson');
  const [baSplit, setBaSplit] = useState(50);

  // Brief form state
  const roles = svc.roles || [];
  const estimatorSections = svc.estimatorSections || [];
  const timelineOptions = svc.timelineOptions || [];

  const [selectedRoleIdx, setSelectedRoleIdx] = useState(0);
  const [selectedSectionMap, setSelectedSectionMap] = useState({});
  const [goalInput, setGoalInput] = useState('');
  const [linksInput, setLinksInput] = useState('');
  const [timelineIdx, setTimelineIdx] = useState(0);
  const [notesInput, setNotesInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [briefError, setBriefError] = useState('');
  const [submittedEnquiry, setSubmittedEnquiry] = useState(null);

  // Sync default selected sections when portfolioService loads
  useEffect(() => {
    if (!estimatorSections.length) return;
    setSelectedSectionMap((prev) => {
      if (Object.keys(prev).length > 0) return prev;
      const initial = {};
      estimatorSections.forEach((sec) => {
        initial[sec.value] = !!sec.defaultSelected;
      });
      return initial;
    });
  }, [estimatorSections]);

  const activeRole = roles[selectedRoleIdx] || {
    value: 'Student applying for internships/jobs',
    label: 'Student',
    roleSubtitle: 'Developer · builder · open to internships',
  };

  const activeTimeline = timelineOptions[timelineIdx] || {
    label: 'No fixed deadline',
    rushFee: 0,
  };

  const selectedExtras = useMemo(
    () => estimatorSections.filter((s) => selectedSectionMap[s.value] && Number(s.price) > 0),
    [estimatorSections, selectedSectionMap]
  );

  const selectedNames = useMemo(
    () => estimatorSections.filter((s) => selectedSectionMap[s.value]).map((s) => s.value),
    [estimatorSections, selectedSectionMap]
  );

  const estimate = useMemo(() => {
    const extrasTotal = selectedExtras.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
    const rush = Number(activeTimeline.rushFee) || 0;
    const low = basePrice + extrasTotal + rush;
    let high = Math.round((low * 1.25) / 1000) * 1000 - 1;
    if (high <= low) high = low + 2000;
    return { low, high, extrasTotal, rush };
  }, [basePrice, selectedExtras, activeTimeline]);

  const generatedMessage = useMemo(() => {
    const lines = [
      'Hi Karan, I want a portfolio website.',
      '',
      `Name: ${nameInput.trim() || '(your name)'}`,
      ...(emailInput.trim() ? [`Email: ${emailInput.trim()}`] : []),
      ...(phoneInput.trim() ? [`WhatsApp / Phone: ${phoneInput.trim()}`] : []),
      `I am a: ${activeRole.value}`,
      `Goal: ${goalInput.trim() || '(what the site should do for you)'}`,
      `Sections I want: ${selectedNames.length ? selectedNames.join(', ') : '(tap sections on the page)'}`,
    ];
    if (linksInput.trim()) lines.push(`My links: ${linksInput.trim()}`);
    lines.push(`Needed live: ${activeTimeline.label}`);
    lines.push(
      `Estimate shown on site: ${price(estimate.low)} – ${price(estimate.high)} (base from ${price(basePrice)}) — please send a fixed quote.`
    );
    if (notesInput.trim()) lines.push(`Notes: ${notesInput.trim()}`);
    lines.push('', 'Please reply with scope, price, and timeline. Thanks!');
    return lines.join('\n');
  }, [nameInput, emailInput, phoneInput, activeRole, goalInput, selectedNames, linksInput, activeTimeline, estimate, basePrice, notesInput]);

  const slugName =
    nameInput
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '') || 'yourname';

  const contactEmail = settings?.contactEmail || 'evercoderbykaran@gmail.com';
  const linkedinUrl = settings?.linkedinUrl || 'https://www.linkedin.com/in/ohiocodehunter';
  const twitterUrl = settings?.twitterUrl || 'https://x.com/ohiocodehunter';
  const waDigits = String(settings?.whatsappNumber || '').replace(/\D/g, '');
  const whatsappShareUrl = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(generatedMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(generatedMessage)}`;
  const mailtoUrl = `mailto:${contactEmail}?subject=${encodeURIComponent(
    `Portfolio Website Brief — ${nameInput.trim() || 'New Enquiry'}`
  )}&body=${encodeURIComponent(generatedMessage)}`;

  const handleCopyForDm = async (platform) => {
    await copyText(generatedMessage);
    toast.success(`Brief copied — paste it in your ${platform} DM!`);
  };

  const scrollTo = (id, focusId) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (focusId) {
        setTimeout(() => {
          const input = document.getElementById(focusId);
          if (input) input.focus({ preventScroll: true });
        }, 420);
      }
    }
  };

  const handleCopy = async () => {
    const ok = await copyText(generatedMessage);
    if (ok) {
      setCopied(true);
      toast.success('Enquiry message copied');
      setTimeout(() => setCopied(false), 2600);
    } else {
      toast.error('Select the message text and copy manually');
    }
  };

  const handleSaveBrief = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    setBriefError('');

    const cleanName = nameInput.trim();
    const cleanEmail = emailInput.trim();
    const cleanPhone = phoneInput.trim();

    if (!cleanName) {
      const msg = 'Please enter your name to book your portfolio.';
      setBriefError(msg);
      toast.error(msg);
      document.getElementById('p-f-name')?.focus();
      return;
    }

    if (!cleanEmail && !cleanPhone) {
      const msg = 'Please enter your email or WhatsApp/phone number so Karan can reply with your quote.';
      setBriefError(msg);
      toast.error(msg);
      document.getElementById('p-f-email')?.focus();
      return;
    }

    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      const msg = 'Please enter a valid email address.';
      setBriefError(msg);
      toast.error(msg);
      document.getElementById('p-f-email')?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          role: activeRole.value,
          goal: goalInput.trim(),
          selectedSections: selectedNames,
          links: linksInput.trim(),
          timeline: activeTimeline.label,
          notes: notesInput.trim(),
          estimatedLow: estimate.low,
          estimatedHigh: estimate.high,
          generatedMessage,
        }),
      });
      setSubmittedEnquiry(res.enquiry);
      toast.success('Portfolio booking saved! Karan will reply with your fixed quote.');
    } catch (err) {
      const msg = err.message || 'Could not submit booking right now.';
      setBriefError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const beforeAfter = svc.beforeAfter || {};

  const seo = settings?.seo || {};
  const siteOrigin =
    seo.siteUrl?.trim().replace(/\/+$/, '') ||
    (typeof window !== 'undefined' ? window.location.origin : '');

  const portfolioJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteOrigin}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Portfolio Service',
            item: `${siteOrigin}/portfolio-service`,
          },
        ],
      },
      {
        '@type': 'Service',
        name: 'Custom Portfolio Website Service',
        provider: {
          '@type': 'Person',
          name: settings?.brandName || 'Karan OCH',
          url: svc.showcaseUrl || 'https://ohiocodehunter.com',
        },
        description: seo.portfolioDescription || svc.heroLede,
        areaServed: 'Worldwide',
        offers: {
          '@type': 'Offer',
          price: String(basePrice),
          priceCurrency: currency === '₹' ? 'INR' : 'USD',
          url: `${siteOrigin}/portfolio-service`,
          availability: 'https://schema.org/InStock',
        },
      },
      ...((svc.faqs || []).length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: svc.faqs.map((f) => ({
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
    <main className="pb-28" aria-label="Portfolio Service">
      <SeoHead
        title={
          seo.portfolioTitle ||
          'Portfolio Service — Custom Websites for Devs & Creators | Karan OCH'
        }
        description={seo.portfolioDescription || seo.defaultDescription}
        canonicalPath="/portfolio-service"
        jsonLd={portfolioJsonLd}
      />
      <div className="mx-auto max-w-[1240px] px-5 pt-6 sm:px-6">
        <Link
          to="/"
          className="font-mono-och inline-flex min-h-[44px] items-center gap-2 text-[0.8rem] font-extrabold tracking-[0.1em] text-[var(--muted)] uppercase no-underline hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Home
        </Link>
      </div>

      {/* HERO + LIVE MOCK */}
      <header className="relative overflow-hidden py-12 pb-20">
        <div
          aria-hidden="true"
          className="font-disp pointer-events-none absolute -bottom-[7%] -left-[1%] text-[clamp(7rem,19vw,17rem)] leading-none font-extrabold whitespace-nowrap text-transparent select-none"
          style={{ WebkitTextStroke: '1px rgba(244,239,232,0.06)' }}
        >
          HIRE ME
        </div>

        <div className="relative mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-11 px-5 sm:px-6 lg:grid-cols-2 lg:gap-14">
          <div>
            <StatusChip>{svc.chipText || 'Now booking portfolio builds'}</StatusChip>
            <h1 className="font-disp my-5.5 text-[clamp(2.8rem,6.8vw,5.2rem)] leading-[0.99] font-extrabold">
              {svc.heroTitlePrefix || 'Your resume is a PDF. Your competition has'}{' '}
              <span className="font-serif-i text-[var(--red2)]">
                {svc.heroTitleHighlight || 'a link.'}
              </span>
            </h1>
            <p className="mb-7 max-w-[32em] text-[1.12rem] text-[var(--muted)]">
              {svc.heroLede}
            </p>
            <div className="mb-4.5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => scrollTo('p-estimator')}
                className="inline-flex min-h-[54px] cursor-pointer items-center justify-center rounded-full bg-[var(--red)] px-6.5 py-3.5 font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-[var(--red2)]"
              >
                Estimate my site →
              </button>
              <a
                href={svc.showcaseUrl || 'https://ohiocodehunter.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full border border-[var(--line2)] px-6.5 py-3.5 font-extrabold text-[var(--text)] no-underline transition hover:bg-white/6"
              >
                See my own portfolio <ExternalLink className="h-4 w-4" />
              </a>
            </div>
            <p className="font-mono-och text-[0.76rem] leading-[1.9] tracking-[0.04em] text-[var(--dim)]">
              <b className="text-[var(--green)]">From {price(basePrice)}</b> per site · fixed quote in
              writing before work starts
              <br />
              No fake testimonials · no agency hand-off · you deal with me directly
            </p>
          </div>

          {/* LIVE INTERACTIVE MOCK */}
          <div>
            <motion.div
              whileHover={{ rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className={cn(
                'overflow-hidden rounded-xl border border-[var(--line2)] shadow-[0_44px_100px_rgba(0,0,0,0.6)] transition-colors duration-300 lg:rotate-[1.2deg]',
                mockTheme === 'crimson' && 'bg-[#141118] text-[var(--text)]',
                mockTheme === 'mono' && 'bg-[#101010] text-[var(--text)]',
                mockTheme === 'paper' && 'bg-[#f4efe8] text-[#17121a]'
              )}
            >
              <div
                className={cn(
                  'flex items-center gap-1.5 border-b px-4 py-3',
                  mockTheme === 'paper'
                    ? 'border-[#17121a]/15 bg-[#e9e1d4]'
                    : 'border-[var(--line)] bg-black/30'
                )}
              >
                <i className="block h-2.5 w-2.5 rounded-full bg-[var(--red)]" />
                <i className="block h-2.5 w-2.5 rounded-full bg-[#3a2f38]" />
                <i className="block h-2.5 w-2.5 rounded-full bg-[#3a2f38]" />
                <span
                  className={cn(
                    'font-mono-och ml-2.5 flex-1 truncate rounded-md border px-3 py-1.5 text-[0.78rem]',
                    mockTheme === 'paper'
                      ? 'border-[#17121a]/18 bg-[#17121a]/6 text-[#554a58]'
                      : 'border-[var(--line)] bg-white/5 text-[var(--muted)]'
                  )}
                >
                  {slugName}.dev
                </span>
              </div>

              <div className="p-7 sm:p-8">
                <div
                  className={cn(
                    'font-mono-och text-[0.7rem] tracking-[0.2em] uppercase',
                    mockTheme === 'mono' ? 'text-[#f4efe8]' : 'text-[var(--red2)]'
                  )}
                >
                  Hello, I&apos;m
                </div>
                <div className="font-disp mt-2.5 text-[clamp(2rem,4.6vw,2.8rem)] leading-[1.02] font-extrabold break-words">
                  {nameInput.trim() || 'Your Name'}
                </div>
                <div
                  className={cn(
                    'mt-2 text-[0.98rem]',
                    mockTheme === 'paper' ? 'text-[#554a58]' : 'text-[var(--muted)]'
                  )}
                >
                  {activeRole.roleSubtitle}
                </div>

                <div className="mt-4.5 flex flex-wrap gap-1.5">
                  {['React', 'Node.js', 'Projects', 'Resume'].map((tag) => (
                    <span
                      key={tag}
                      className={cn(
                        'font-mono-och rounded-full border px-2.5 py-1 text-[0.72rem]',
                        mockTheme === 'mono'
                          ? 'border-white/35 bg-white/7 text-[#eee]'
                          : 'border-[rgba(255,70,94,0.4)] bg-[var(--red-soft)] text-[#ffd7dc]',
                        mockTheme === 'paper' && 'border-[var(--red)]/40 text-[var(--red)]'
                      )}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  {[
                    ['Featured project', 'What you built, and why it matters'],
                    ['Experience', 'Internships, clubs, hackathons'],
                  ].map(([title, sub]) => (
                    <div
                      key={title}
                      className={cn(
                        'rounded-lg border p-3.5',
                        mockTheme === 'paper'
                          ? 'border-[#17121a]/14 bg-white'
                          : 'border-[var(--line)] bg-black/28'
                      )}
                    >
                      <b className="font-disp block text-[0.98rem]">{title}</b>
                      <span
                        className={cn(
                          'text-[0.8rem]',
                          mockTheme === 'paper' ? 'text-[#554a58]' : 'text-[var(--muted)]'
                        )}
                      >
                        {sub}
                      </span>
                      <div
                        className="mt-3 h-[5px] rounded-full"
                        style={{
                          background:
                            mockTheme === 'mono'
                              ? 'linear-gradient(90deg,#f4efe8,transparent)'
                              : 'linear-gradient(90deg,#e8263d,transparent)',
                        }}
                      />
                    </div>
                  ))}
                </div>

                <div
                  className={cn(
                    'mt-5.5 flex flex-wrap items-center justify-between gap-3 border-t pt-4',
                    mockTheme === 'paper' ? 'border-[#17121a]/15' : 'border-[var(--line)]'
                  )}
                >
                  <span
                    className={cn(
                      'font-mono-och text-[0.74rem]',
                      mockTheme === 'paper' ? 'text-[#8a7f8c]' : 'text-[var(--dim)]'
                    )}
                  >
                    github.com/{slugName}
                  </span>
                  <span
                    className={cn(
                      'rounded-full px-4 py-2 text-[0.85rem] font-extrabold',
                      mockTheme === 'mono'
                        ? 'bg-[#f4efe8] text-[#111]'
                        : 'bg-[var(--red)] text-white'
                    )}
                  >
                    Hire me →
                  </span>
                </div>
              </div>
            </motion.div>

            {/* MOCK CONTROLS */}
            <div className="mt-6 rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5">
              <label
                htmlFor="p-previewName"
                className="font-mono-och mb-2 block text-[0.68rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase"
              >
                Try it — type your name
              </label>
              <input
                id="p-previewName"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g. Priya Sharma"
                className="min-h-[50px] w-full rounded-[10px] border border-[var(--line2)] bg-[#0b0a0f] px-4 py-3 text-[var(--text)] outline-none placeholder:text-[#5c5563] focus:border-[var(--red2)] focus:ring-3 focus:ring-[rgba(232,38,61,0.22)]"
              />
              <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Preview style">
                {[
                  ['crimson', 'Crimson', '#e8263d'],
                  ['mono', 'Mono', '#111111'],
                  ['paper', 'Editorial', '#f4efe8'],
                ].map(([key, label, dotColor]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={mockTheme === key}
                    onClick={() => setMockTheme(key)}
                    className={cn(
                      'inline-flex min-h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border px-3.5 py-2.5 text-[0.88rem] font-extrabold transition',
                      mockTheme === key
                        ? 'border-[var(--paper)] bg-[var(--paper)] text-[#141017]'
                        : 'border-[var(--line2)] text-[var(--muted)] hover:text-white'
                    )}
                  >
                    <i
                      className="block h-3.5 w-3.5 rounded-full border border-[var(--line2)]"
                      style={{ background: dotColor }}
                    />
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-3.5 text-center text-[0.88rem] text-[var(--dim)]">
              A taste of the shape. The real example is mine —{' '}
              <a
                href={svc.showcaseUrl || 'https://ohiocodehunter.com'}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#ff8b99]"
              >
                ohiocodehunter.com
              </a>
            </p>
          </div>
        </div>
      </header>

      <Ticker items={settings?.portfolioTickers || []} dark />

      {/* BEFORE / AFTER */}
      <section className="py-16 md:py-22">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <Reveal>
            <SectionHeader
              number="01"
              label="The difference"
              title={
                <>
                  Drag it.{' '}
                  <span className="font-serif-i text-[var(--red2)]">Feel the upgrade.</span>
                </>
              }
              lede="Same person. Same projects. One version gets skimmed and forgotten — the other gets shared, saved and replied to."
            />
          </Reveal>

          <Reveal>
            <div className="overflow-hidden rounded-xl border border-[var(--line2)] bg-[var(--panel)]">
              <div className="relative min-h-[400px] sm:min-h-[380px]">
                {/* BEFORE */}
                <div className="absolute inset-0 bg-[#191419] p-6 text-[var(--muted)] sm:p-9">
                  <span className="font-mono-och text-[0.7rem] font-bold tracking-[0.16em] text-[var(--dim)] uppercase">
                    {beforeAfter.beforeTag || 'Before — resume_final_v7.pdf'}
                  </span>
                  <h3 className="font-disp my-3.5 max-w-[11em] text-[clamp(1.6rem,3.6vw,2.4rem)] leading-[1.08] font-bold text-[var(--text)]">
                    {beforeAfter.beforeTitle || 'Buried in a downloads folder.'}
                  </h3>
                  <p className="m-0 max-w-[24em] text-[0.97rem]">{beforeAfter.beforeDesc}</p>
                  <div aria-hidden="true" className="mt-6 grid max-w-[300px] gap-2.5">
                    {['82%', '64%', '74%', '48%'].map((w, i) => (
                      <i
                        key={i}
                        className="block h-[9px] rounded-full bg-white/14"
                        style={{ width: w }}
                      />
                    ))}
                  </div>
                </div>

                {/* AFTER */}
                <div
                  className="absolute inset-0 bg-gradient-to-br from-[#2a0f18] to-[#14101c] p-6 sm:p-9"
                  style={{ clipPath: `inset(0 0 0 ${baSplit}%)` }}
                >
                  <span className="font-mono-och block text-right text-[0.7rem] font-bold tracking-[0.16em] text-[var(--red2)] uppercase">
                    {beforeAfter.afterTag || 'After — yourname.dev'}
                  </span>
                  <h3 className="font-disp my-3.5 ml-auto max-w-[11em] text-right text-[clamp(1.6rem,3.6vw,2.4rem)] leading-[1.08] font-bold">
                    {beforeAfter.afterTitle || 'One link. Instantly hireable.'}
                  </h3>
                  <p className="m-0 ml-auto max-w-[24em] text-right text-[0.97rem] text-[var(--muted)]">
                    {beforeAfter.afterDesc}
                  </p>
                  <div aria-hidden="true" className="mt-6 ml-auto grid max-w-[300px] gap-2.5">
                    {['82%', '64%', '74%', '48%'].map((w, i) => (
                      <i
                        key={i}
                        className="block h-[9px] rounded-full bg-gradient-to-r from-transparent to-[var(--red2)]"
                        style={{ width: w }}
                      />
                    ))}
                  </div>
                </div>

                {/* DIVIDER */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 w-0.5 -translate-x-1/2 bg-[var(--paper)]"
                  style={{ left: `${baSplit}%` }}
                >
                  <span className="absolute top-1/2 left-1/2 grid h-10.5 w-10.5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[var(--paper)] font-black text-[#141017]">
                    ⇔
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4.5 border-t border-[var(--line)] px-6 py-5">
                <label
                  htmlFor="baRange"
                  className="font-mono-och text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase"
                >
                  Before ⇔ After
                </label>
                <input
                  id="baRange"
                  type="range"
                  min={4}
                  max={96}
                  value={baSplit}
                  onChange={(e) => setBaSplit(Number(e.target.value))}
                  aria-label="Reveal before and after comparison"
                  className="min-h-[44px] min-w-[180px] flex-1 accent-[var(--red)]"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* PROOF OF BUILDING (PROJECTS FROM MONGODB) */}
      <section id="p-work" className="pb-16 md:pb-22">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <Reveal>
            <SectionHeader
              number="02"
              label="Proof of building"
              title={
                <>
                  Judge me by{' '}
                  <span className="font-serif-i text-[var(--red2)]">what I&apos;ve built.</span>
                </>
              }
              lede="No borrowed logos, no invented client list. These are featured projects from my own portfolio — open them, poke around, and decide if you want that standard on your site."
            />
          </Reveal>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-12">
            {projects.map((proj, idx) => {
              const spanSeven = idx % 3 === 0;
              return (
                <motion.article
                  key={proj._id || proj.title}
                  whileHover={{ y: -3 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  className={cn(
                    'relative flex min-h-[240px] flex-col overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--panel)] p-7 transition-colors hover:border-[rgba(255,70,94,0.5)] md:col-span-5',
                    spanSeven && 'md:col-span-7'
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="font-disp pointer-events-none absolute -bottom-6 right-1.5 text-[6.2rem] leading-none font-extrabold text-transparent select-none"
                    style={{ WebkitTextStroke: '1px rgba(255,70,94,0.22)' }}
                  >
                    {proj.ghostCode || proj.title.slice(0, 2)}
                  </span>
                  <span className="font-mono-och text-[0.68rem] font-bold tracking-[0.16em] text-[var(--red2)] uppercase">
                    {proj.tag || 'Featured build'}
                  </span>
                  <span className="font-mono-och absolute top-6 right-6.5 text-[0.8rem] text-[var(--dim)]">
                    0{idx + 1} / 0{projects.length}
                  </span>
                  <h3 className="font-disp relative z-10 mt-auto mb-2 text-[clamp(2rem,4.4vw,3rem)] leading-none font-extrabold">
                    {proj.title}
                  </h3>
                  <p className="relative z-10 m-0 max-w-[26em] text-[var(--muted)]">
                    {proj.description}
                  </p>
                  {proj.techStack?.length > 0 && (
                    <div className="relative z-10 mt-4 flex flex-wrap gap-1.5">
                      {proj.techStack.map((t) => (
                        <span
                          key={t}
                          className="font-mono-och rounded-full border border-[var(--line)] bg-black/30 px-2.5 py-0.5 text-[0.68rem] text-[var(--muted)]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.article>
              );
            })}
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={svc.showcaseUrl || 'https://ohiocodehunter.com'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[54px] items-center justify-center rounded-full bg-[var(--red)] px-6.5 py-3.5 font-extrabold text-white no-underline transition hover:bg-[var(--red2)]"
            >
              View them on ohiocodehunter.com
            </a>
            <a
              href={svc.githubUrl || 'https://github.com/ohiocodehunter'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[54px] items-center justify-center rounded-full border border-[var(--line2)] px-6.5 py-3.5 font-extrabold text-[var(--text)] no-underline transition hover:bg-white/6"
            >
              github.com/ohiocodehunter
            </a>
          </div>

          <p className="mt-6.5 max-w-[52em] border-l-[3px] border-[var(--red)] py-1 pl-4 text-[0.92rem] leading-relaxed text-[var(--muted)]">
            <strong className="text-[var(--text)]">Straight talk:</strong> I&apos;m a student
            developer building this service now, so I won&apos;t dress it up with fake
            testimonials or client counts. My portfolio and GitHub are the proof on offer — and
            your site gets the same care I put into mine.
          </p>
        </div>
      </section>

      {/* INCLUDED & PRICING */}
      <section id="p-included" className="pb-16 md:pb-22">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <Reveal>
            <SectionHeader
              number="03"
              label="Included & price"
              title={
                <>
                  What you get,{' '}
                  <span className="font-serif-i text-[var(--red2)]">and what it costs.</span>
                </>
              }
            />
          </Reveal>

          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.15fr_0.85fr]">
            <Reveal>
              <div className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-6 sm:p-8">
                <h3 className="font-disp mt-0 mb-1.5 text-[1.45rem] font-bold">
                  Every build includes
                </h3>
                <p className="mt-0 mb-6 text-[0.95rem] text-[var(--muted)]">
                  The base build, done properly — not a template with your name swapped in.
                </p>
                <ul className="m-0 list-none p-0">
                  {(svc.includedFeatures || []).map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex gap-3.5 border-b border-[var(--line)] py-4 text-[var(--muted)] first:pt-1 last:border-b-0"
                    >
                      <span className="mt-0.5 grid h-[25px] w-[25px] flex-none place-items-center rounded-[7px] bg-[var(--red-soft)] text-[0.82rem] font-black text-[var(--red2)]">
                        ✓
                      </span>
                      <span>
                        <strong className="text-[var(--text)]">{feat.title}</strong> —{' '}
                        {feat.description}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <aside className="rounded-xl border border-[rgba(255,70,94,0.5)] bg-gradient-to-br from-[#28111a] to-[#150e16] p-7 sm:p-8.5 lg:sticky lg:top-24">
                <div className="font-mono-och text-[0.72rem] font-bold tracking-[0.16em] text-[#ff8b99] uppercase">
                  Starting price
                </div>
                <div className="font-disp my-3.5 text-[3.4rem] leading-none font-extrabold tracking-[-0.04em]">
                  {price(basePrice)}{' '}
                  <small className="text-[1.05rem] tracking-normal text-[var(--muted)]">
                    / site
                  </small>
                </div>
                <p className="mt-3 mb-0 text-[var(--muted)]">{svc.pricingNote}</p>
                <button
                  type="button"
                  onClick={() => scrollTo('p-estimator')}
                  className="mt-6 inline-flex min-h-[54px] w-full cursor-pointer items-center justify-center rounded-full bg-[var(--red)] px-6 py-3.5 font-extrabold text-white transition hover:bg-[var(--red2)]"
                >
                  Estimate my build →
                </button>
                <p className="mt-3 mb-0 text-[0.88rem] text-[var(--dim)]">
                  No surprise charges mid-build. If your brief needs more than the base, you&apos;ll
                  see exactly why in the quote — before anything starts.
                </p>
              </aside>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SCOPE ESTIMATOR + BRIEF */}
      <section id="p-estimator" className="pb-16 md:pb-22">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <Reveal>
            <SectionHeader
              number="04"
              label="Scope estimator + brief"
              title={
                <>
                  Build your brief.{' '}
                  <span className="font-serif-i text-[var(--red2)]">See your range.</span>
                </>
              }
              lede={`Tap your options — the estimate updates live, anchored at the ${price(basePrice)} base, and your enquiry message writes itself.`}
            />
          </Reveal>

          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.08fr_0.92fr]">
            <Reveal>
              <form
                onSubmit={handleSaveBrief}
                className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-6 sm:p-8"
              >
                <h3 className="font-disp mt-0 mb-1.5 text-[1.45rem] font-bold">Your brief</h3>
                <p className="mt-0 mb-6 text-[0.95rem] text-[var(--muted)]">
                  Everything here feeds the estimate and the message on the right.
                </p>

                <div className="mb-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="p-f-name"
                      className="font-mono-och mb-1.5 block text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase"
                    >
                      Your name *
                    </label>
                    <input
                      id="p-f-name"
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="e.g. Priya Sharma"
                      className="min-h-[52px] w-full rounded-[10px] border border-[var(--line2)] bg-[#0b0a0f] px-4 py-3 text-[var(--text)] outline-none placeholder:text-[#5c5563] focus:border-[var(--red2)] focus:ring-3 focus:ring-[rgba(232,38,61,0.22)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="p-f-email"
                      className="font-mono-och mb-1.5 block text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase"
                    >
                      Your email *
                    </label>
                    <input
                      id="p-f-email"
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="you@example.com"
                      className="min-h-[52px] w-full rounded-[10px] border border-[var(--line2)] bg-[#0b0a0f] px-4 py-3 text-[var(--text)] outline-none placeholder:text-[#5c5563] focus:border-[var(--red2)] focus:ring-3 focus:ring-[rgba(232,38,61,0.22)]"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label
                    htmlFor="p-f-phone"
                    className="font-mono-och mb-1.5 block text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase"
                  >
                    WhatsApp / Phone <span className="font-sans normal-case">(optional if email given)</span>
                  </label>
                  <input
                    id="p-f-phone"
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="min-h-[52px] w-full rounded-[10px] border border-[var(--line2)] bg-[#0b0a0f] px-4 py-3 text-[var(--text)] outline-none placeholder:text-[#5c5563] focus:border-[var(--red2)] focus:ring-3 focus:ring-[rgba(232,38,61,0.22)]"
                  />
                </div>

                <fieldset className="m-0 mb-5 border-0 p-0">
                  <legend className="font-mono-och mb-2.5 text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase">
                    I am a…
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {roles.map((r, idx) => (
                      <motion.button
                        key={r.value}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        aria-pressed={selectedRoleIdx === idx}
                        onClick={() => setSelectedRoleIdx(idx)}
                        className={cn(
                          'min-h-[46px] cursor-pointer rounded-full border px-4.5 py-2.5 text-[0.92rem] font-bold transition',
                          selectedRoleIdx === idx
                            ? 'border-[var(--red)] bg-[var(--red)] text-white'
                            : 'border-[var(--line2)] bg-white/[0.03] text-[var(--muted)] hover:border-[rgba(255,70,94,0.6)] hover:text-white'
                        )}
                      >
                        {r.label}
                      </motion.button>
                    ))}
                  </div>
                </fieldset>

                <div className="mb-5">
                  <label
                    htmlFor="p-f-goal"
                    className="font-mono-och mb-1.5 block text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase"
                  >
                    What should the site do for you?
                  </label>
                  <input
                    id="p-f-goal"
                    type="text"
                    value={goalInput}
                    onChange={(e) => setGoalInput(e.target.value)}
                    placeholder="e.g. Help me land a frontend internship"
                    className="min-h-[52px] w-full rounded-[10px] border border-[var(--line2)] bg-[#0b0a0f] px-4 py-3 text-[var(--text)] outline-none placeholder:text-[#5c5563] focus:border-[var(--red2)] focus:ring-3 focus:ring-[rgba(232,38,61,0.22)]"
                  />
                </div>

                <fieldset className="m-0 mb-5 border-0 p-0">
                  <legend className="font-mono-och mb-2.5 text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase">
                    Sections &amp; extras{' '}
                    <span className="font-sans text-[0.82rem] tracking-normal normal-case">
                      (base build included; extras show their add-on)
                    </span>
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {estimatorSections.map((sec) => {
                      const pressed = !!selectedSectionMap[sec.value];
                      return (
                        <motion.button
                          key={sec.value}
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          aria-pressed={pressed}
                          onClick={() =>
                            setSelectedSectionMap((prev) => ({
                              ...prev,
                              [sec.value]: !prev[sec.value],
                            }))
                          }
                          className={cn(
                            'min-h-[46px] cursor-pointer rounded-full border px-4 py-2.5 text-[0.92rem] font-bold transition',
                            pressed
                              ? 'border-[var(--red)] bg-[var(--red)] text-white'
                              : 'border-[var(--line2)] bg-white/[0.03] text-[var(--muted)] hover:border-[rgba(255,70,94,0.6)] hover:text-white'
                          )}
                        >
                          {sec.label}
                          <span className="font-mono-och ml-1.5 text-[0.72rem] opacity-85">
                            {sec.price > 0 ? `+${price(sec.price)}` : 'included'}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="mb-4">
                  <label
                    htmlFor="p-f-links"
                    className="font-mono-och mb-1.5 block text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase"
                  >
                    Links to your work <span className="font-sans normal-case">(optional)</span>
                  </label>
                  <input
                    id="p-f-links"
                    type="text"
                    value={linksInput}
                    onChange={(e) => setLinksInput(e.target.value)}
                    placeholder="e.g. github.com/you, linkedin.com/in/you"
                    className="min-h-[52px] w-full rounded-[10px] border border-[var(--line2)] bg-[#0b0a0f] px-4 py-3 text-[var(--text)] outline-none placeholder:text-[#5c5563] focus:border-[var(--red2)] focus:ring-3 focus:ring-[rgba(232,38,61,0.22)]"
                  />
                </div>

                <div className="mb-4">
                  <label
                    htmlFor="p-f-timeline"
                    className="font-mono-och mb-1.5 block text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase"
                  >
                    When do you need it live?
                  </label>
                  <select
                    id="p-f-timeline"
                    value={timelineIdx}
                    onChange={(e) => setTimelineIdx(Number(e.target.value))}
                    className="min-h-[52px] w-full rounded-[10px] border border-[var(--line2)] bg-[#0b0a0f] px-4 py-3 text-[var(--text)] outline-none focus:border-[var(--red2)] focus:ring-3 focus:ring-[rgba(232,38,61,0.22)]"
                  >
                    {timelineOptions.map((opt, idx) => (
                      <option key={opt.label} value={idx}>
                        {opt.label}
                        {opt.rushFee > 0 ? ` (+${price(opt.rushFee)})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-5">
                  <label
                    htmlFor="p-f-notes"
                    className="font-mono-och mb-1.5 block text-[0.7rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase"
                  >
                    Anything else?
                  </label>
                  <textarea
                    id="p-f-notes"
                    rows={3}
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    placeholder="e.g. I like dark minimal sites. Do you help with buying a domain?"
                    className="w-full rounded-[10px] border border-[var(--line2)] bg-[#0b0a0f] px-4 py-3 text-[var(--text)] outline-none placeholder:text-[#5c5563] focus:border-[var(--red2)] focus:ring-3 focus:ring-[rgba(232,38,61,0.22)]"
                  />
                </div>

                {briefError && (
                  <div
                    role="alert"
                    className="mb-4 rounded-[10px] border border-[rgba(255,70,94,0.45)] bg-[var(--red-soft)] p-3.5 text-sm text-[#ffc2ca]"
                  >
                    {briefError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--red)] px-6 py-3.5 font-extrabold text-white transition hover:bg-[var(--red2)] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Booking your portfolio...' : 'Book my portfolio →'}
                </button>
              </form>
            </Reveal>

            {/* LIVE ESTIMATE & MESSAGE OUTPUT */}
            <div className="lg:sticky lg:top-24">
              <div
                aria-live="polite"
                className="mb-4 rounded-xl border border-[rgba(255,70,94,0.5)] bg-gradient-to-br from-[#28111a] to-[#150e16] p-7"
              >
                <span className="font-mono-och text-[0.7rem] font-bold tracking-[0.16em] text-[#ff8b99] uppercase">
                  Indicative estimate
                </span>
                <div className="font-disp my-3 text-[clamp(2rem,5vw,2.8rem)] leading-[1.05] font-extrabold tracking-[-0.035em]">
                  {price(estimate.low)} – {price(estimate.high)}
                </div>
                <p className="m-0 text-[0.93rem] text-[var(--muted)]">
                  Anchored at the {price(basePrice)} base build. Your{' '}
                  <strong className="text-[var(--text)]">fixed quote</strong> is confirmed in
                  writing from your brief — before any work or payment.
                </p>

                <div className="font-mono-och mt-4.5 grid gap-2 border-t border-[var(--line)] pt-4 text-[0.8rem] text-[var(--muted)]">
                  <div className="flex justify-between gap-4">
                    <span>Base build</span>
                    <b className="text-[var(--text)]">{price(basePrice)}</b>
                  </div>
                  {selectedExtras.map((ex) => (
                    <div key={ex.value} className="flex justify-between gap-4">
                      <span>{ex.value}</span>
                      <b className="text-[var(--text)]">+{price(ex.price)}</b>
                    </div>
                  ))}
                  {estimate.rush > 0 && (
                    <div className="flex justify-between gap-4">
                      <span>Priority timeline</span>
                      <b className="text-[var(--text)]">+{price(estimate.rush)}</b>
                    </div>
                  )}
                  <div className="flex justify-between gap-4 border-t border-[var(--line)] pt-2">
                    <span>Indicative range</span>
                    <b className="text-[var(--text)]">
                      {price(estimate.low)} – {price(estimate.high)}
                    </b>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-6 sm:p-7">
                <h3 className="font-disp mt-0 mb-1 text-[1.35rem] font-bold">
                  Your enquiry message
                </h3>
                <p className="mt-0 mb-4 text-[0.93rem] text-[var(--muted)]">
                  Written for you, updated as you tap.
                </p>

                <pre className="font-mono-och min-h-[230px] overflow-x-auto rounded-[10px] border border-[var(--line)] bg-[#0b0a0f] p-5 text-[0.82rem] leading-[1.7] whitespace-pre-wrap break-words text-[#eadfe2]">
                  {generatedMessage}
                </pre>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSaveBrief}
                    className="inline-flex min-h-[52px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--red)] px-5 py-3 font-extrabold text-white transition hover:bg-[var(--red2)] disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? 'Booking...' : 'Book my portfolio →'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex min-h-[52px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--line2)] px-5 py-3 font-extrabold text-[var(--text)] transition hover:bg-white/6"
                  >
                    {copied ? <Check className="h-4 w-4 text-[var(--green)]" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Copied ✓' : 'Copy message'}
                  </button>
                </div>

                {briefError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-[10px] border border-[rgba(255,70,94,0.45)] bg-[var(--red-soft)] p-3.5 text-sm text-[#ffc2ca]"
                  >
                    {briefError}
                  </div>
                )}

                {/* DIRECT DM / EMAIL OPTIONS */}
                <div className="mt-4 border-t border-[var(--line)] pt-4">
                  <p className="font-mono-och mb-2.5 text-[0.68rem] font-bold tracking-[0.14em] text-[var(--dim)] uppercase">
                    Or send directly via DM / Email (copies brief for DMs)
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <a
                      href={mailtoUrl}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[var(--line2)] bg-white/[0.03] px-3 py-2 text-xs font-bold text-[var(--text)] no-underline transition hover:border-[var(--red2)] hover:bg-[var(--red-soft)]"
                    >
                      <Mail className="h-3.5 w-3.5 text-[var(--red2)]" /> Email
                    </a>
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleCopyForDm('LinkedIn')}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[var(--line2)] bg-white/[0.03] px-3 py-2 text-xs font-bold text-[var(--text)] no-underline transition hover:border-[var(--red2)] hover:bg-[var(--red-soft)]"
                    >
                      <Linkedin className="h-3.5 w-3.5 text-[var(--red2)]" /> LinkedIn
                    </a>
                    <a
                      href={whatsappShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[var(--line2)] bg-white/[0.03] px-3 py-2 text-xs font-bold text-[var(--text)] no-underline transition hover:border-[var(--red2)] hover:bg-[var(--red-soft)]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[var(--green)]" /> WhatsApp
                    </a>
                    <a
                      href={twitterUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => handleCopyForDm('X / Twitter')}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[var(--line2)] bg-white/[0.03] px-3 py-2 text-xs font-bold text-[var(--text)] no-underline transition hover:border-[var(--red2)] hover:bg-[var(--red-soft)]"
                    >
                      X / Twitter
                    </a>
                  </div>
                </div>

                {submittedEnquiry && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 rounded-[10px] border border-[rgba(47,212,140,0.4)] bg-[rgba(47,212,140,0.09)] p-4 text-[0.9rem] text-[#c2f5de]"
                  >
                    <strong>Booking confirmed for {submittedEnquiry.name}!</strong>
                    <p className="mt-1 mb-0 text-xs text-[#c2f5de]/90">
                      Saved in MongoDB ({submittedEnquiry.email || submittedEnquiry.phone}) ·
                      Estimate {price(submittedEnquiry.estimatedLow)} –{' '}
                      {price(submittedEnquiry.estimatedHigh)}. Karan will reply with your fixed quote.
                    </p>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section id="p-process" className="pb-16 md:pb-22">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <Reveal>
            <SectionHeader
              number="05"
              label="Process"
              title={
                <>
                  Four steps.{' '}
                  <span className="font-serif-i text-[var(--red2)]">No agency theatre.</span>
                </>
              }
            />
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-[var(--line)] sm:grid-cols-2 lg:grid-cols-4">
              {(svc.processSteps || []).map((st, idx) => (
                <div
                  key={idx}
                  className={`bg-[var(--panel)] p-7 pb-9 ${
                    idx > 0 ? 'border-t border-[var(--line)] lg:border-t-0 lg:border-l' : ''
                  }`}
                >
                  <div className="font-disp stroke-red text-[3rem] leading-none font-extrabold">
                    {st.number}
                  </div>
                  <h3 className="font-disp mt-4.5 mb-2 text-[1.2rem] font-bold">{st.title}</h3>
                  <p className="m-0 text-[0.94rem] text-[var(--muted)]">{st.description}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="p-faq" className="pb-16 md:pb-22">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <Reveal>
            <SectionHeader number="06" label="Questions" title="Answered straight." />
          </Reveal>
          <FaqAccordion faqs={svc.faqs || []} />
        </div>
      </section>

      {/* FINAL */}
      <div className="border-t border-[var(--line)] bg-[radial-gradient(720px_400px_at_50%_118%,rgba(232,38,61,0.34),transparent_65%),var(--bg2)] py-20 text-center md:py-24">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-6">
          <h2 className="font-disp mx-auto mb-4.5 max-w-[14em] text-[clamp(2.4rem,6.4vw,4.5rem)] leading-none font-extrabold">
            Your work is already good.{' '}
            <span className="font-serif-i text-[var(--red2)]">Give it a front door.</span>
          </h2>
          <p className="mx-auto mb-8 max-w-[34em] text-[1.1rem] text-[var(--muted)]">
            Two minutes to build the brief, one message to send it. Scope, fixed price and timeline
            back in writing.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => scrollTo('p-estimator', 'p-f-name')}
              className="inline-flex min-h-[54px] cursor-pointer items-center justify-center rounded-full bg-[var(--red)] px-7 py-3.5 font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-[var(--red2)]"
            >
              Book my portfolio →
            </button>
            <a
              href={svc.showcaseUrl || 'https://ohiocodehunter.com'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[54px] items-center justify-center rounded-full border border-[var(--line2)] px-7 py-3.5 font-extrabold text-[var(--text)] no-underline transition hover:bg-white/6"
            >
              ohiocodehunter.com
            </a>
          </div>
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
              Want to learn what gets devs noticed?
            </h2>
            <p className="m-0 max-w-[36em] text-[var(--muted)]">
              Dev Breakdowns is my weekly research into student developers who landed internships —
              posts, portfolio, projects, timeline, with templates. Founding waitlist free;{' '}
              {inr(settings?.devMonthlyPrice ?? 499)}/month at launch.
            </p>
          </div>
          <Link
            to="/dev-breakdowns"
            className="relative z-10 inline-flex min-h-[54px] items-center justify-center rounded-full bg-[var(--red)] px-6.5 py-3.5 font-extrabold text-white no-underline transition hover:bg-[var(--red2)]"
          >
            Open Dev Breakdowns →
          </Link>
        </div>
      </div>

      {/* STICKY BOTTOM CTA (MOBILE + DESKTOP) */}
      <div className="fixed right-0 bottom-0 left-0 z-40 flex items-center justify-between gap-4 border-t border-[var(--line2)] bg-[rgba(10,9,11,0.94)] px-4 py-3 backdrop-blur-md md:right-auto md:bottom-4 md:left-1/2 md:w-auto md:min-w-[540px] md:-translate-x-1/2 md:rounded-full md:border md:px-5 md:py-2.5 md:shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
        <div className="leading-tight">
          <b className="font-disp block text-[1.1rem]">
            {estimate.extrasTotal + estimate.rush > 0
              ? `${price(estimate.low)} – ${price(estimate.high)}`
              : `From ${price(basePrice)}`}
          </b>
          <span className="font-mono-och text-[0.6rem] tracking-[0.1em] text-[var(--muted)] uppercase">
            {estimate.extrasTotal + estimate.rush > 0
              ? `Base ${price(basePrice)} + ${price(estimate.extrasTotal + estimate.rush)} add-ons`
              : `Estimate ${price(estimate.low)} – ${price(estimate.high)} · fixed quote first`}
          </span>
        </div>
        <button
          type="button"
          onClick={() => scrollTo('p-estimator', 'p-f-name')}
          className="flex-1 cursor-pointer rounded-full bg-[var(--red)] px-6 py-3 text-center text-sm font-extrabold text-white transition hover:bg-[var(--red2)] md:flex-none"
        >
          Book my portfolio →
        </button>
      </div>
    </main>
  );
}
