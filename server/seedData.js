import { Breakdown } from './models/Breakdown.js';
import { PortfolioService } from './models/PortfolioService.js';
import { PortfolioProject } from './models/PortfolioProject.js';
import { SiteSettings } from './models/SiteSettings.js';

export const initialBreakdowns = [
  {
    issueNumber: '#001',
    slug: 'ninad-naik-proof-beats-follow-up',
    title: 'Ninad Naik: “Proof beats follow-up.”',
    headline: '100 messages. 3 days of silence. One night of building.',
    summary:
      'Ninad Naik sent 100+ personalised cold messages, got a founder call, then heard nothing for three days. Instead of “just checking in,” he built a small AI project overnight and sent one line of proof. He landed the internship at Fanisin.',
    personName: 'Ninad Naik',
    company: 'Fanisin',
    category: 'internship',
    categoryLabel: 'Internship win',
    metaTag: 'Full anatomy + 7-day plan',
    source: 'His public LinkedIn post',
    status: 'published',
    isFeatured: true,
    order: 1,
    stats: [
      { value: '100+', label: 'Personalised cold messages' },
      { value: '1', label: 'Founder call earned' },
      { value: '3d', label: 'Of silence after' },
      { value: '1', label: 'Night build → offer' },
    ],
    storyTimeline: [
      {
        stepNumber: 1,
        when: 'The grind',
        title: '100+ personalised cold messages',
        description:
          "Not copy-paste spam. Ninad researched founders and teams, then wrote messages that referenced their work. Volume with relevance — the part most students skip because it's slow.",
      },
      {
        stepNumber: 2,
        when: 'The opening',
        title: 'One founder call',
        description:
          "Out of 100+ messages, a founder at Fanisin replied and got on a call. That's the real conversion rate of cold outreach — and why the follow-up matters more than the first message.",
      },
      {
        stepNumber: 3,
        when: 'The silence',
        title: 'Three days. Nothing.',
        description:
          'This is where 99% of students send “Hi, just checking in 🙂” — a message that asks for attention and gives nothing back. It almost never works, and it quietly lowers your value.',
      },
      {
        stepNumber: 4,
        when: 'The move',
        title: 'Built a small AI project in one night',
        description:
          'Instead of a nudge, he built something relevant to the company — small, focused, finished. One night of work that answered the only question the founder had: can this person actually build?',
      },
      {
        stepNumber: 5,
        when: 'The close',
        title: 'One line of proof → internship',
        description:
          'He sent the project with a single line. No essay, no begging. The proof did the talking, the conversation restarted, and he landed the internship at Fanisin.',
      },
    ],
    whyItMatters: [
      "He wasn't the most qualified applicant — he was the most evident one.",
      'The project didn’t need to be big. It needed to be relevant and finished.',
      'Silence isn’t rejection. It’s a test most people fail with a weak follow-up.',
      'Every step here is copyable by a student with a laptop and a week.',
    ],
    patternFormula: [
      {
        number: '01',
        title: 'Personalised volume earns the conversation',
        description:
          "100+ messages sounds like spam until you see the personalisation. Relevance is what separates outreach from noise — and it's the entry ticket, not the win.",
      },
      {
        number: '02',
        title: 'Silence is information, not rejection',
        description:
          'Founders are busy, not cruel. Three quiet days means your file is in a pile. The question is what makes you climb out of it.',
      },
      {
        number: '03',
        title: 'Proof beats follow-up — every time',
        description:
          '“Just checking in” spends social capital. A finished, relevant build deposits it. You stop being an applicant and start being a preview of the hire.',
      },
      {
        number: '04',
        title: 'Small + relevant + finished > big + generic + someday',
        description:
          'One night, one focused AI project, aimed at their world. Scope is a feature: it proves speed, taste and follow-through in a single link.',
      },
      {
        number: '05',
        title: 'One line. Let the work talk.',
        description:
          "The shorter the message, the stronger the signal. Confidence reads as brevity when there's proof attached.",
      },
    ],
    honestCaveat:
      "This is one student's story from his own public post — not a controlled experiment. Timing and luck played a part, and 100+ messages is real work. The pattern raises your odds; it doesn't guarantee an offer. Anyone who promises otherwise is selling you something.",
    actionPlan: [
      {
        day: 1,
        title: 'Pick your targets',
        description:
          "List 20 founders/teams you'd genuinely want to intern with. Note one specific thing each has shipped.",
      },
      {
        day: 2,
        title: 'Write 10 personalised messages',
        description:
          'Use the structure: their work → your observation → your proof. Quality over copy-paste.',
      },
      {
        day: 3,
        title: 'Send batch one + post publicly',
        description:
          "Send the 10. Then post what you're building this week — visibility compounds outreach.",
      },
      {
        day: 4,
        title: 'Follow the silence rule',
        description:
          "No replies yet? Don't nudge. Start scoping a small build relevant to your top target.",
      },
      {
        day: 5,
        title: 'Build night',
        description:
          'Ship the smallest impressive version. Live link, clean README, 60-second demo if you can.',
      },
      {
        day: 6,
        title: 'Send the one-liner',
        description:
          'Proof + one line. Then send 10 more personalised messages to the next batch.',
      },
      {
        day: 7,
        title: 'Review & repeat',
        description:
          "What got replies? Double down. Plan next week's target list using the same pattern.",
      },
    ],
    templates: [
      {
        title: 'Personalised cold message',
        description: "The structure behind 100+ messages that didn't read like spam.",
        previewSnippet:
          "Hi [Name], I saw [specific thing they shipped] and noticed [observation]… I'm a [year] student building [relevant project].",
        fullContent:
          "Hi [Name],\n\nSaw [specific feature/post they shipped] at [Company] — liked how you handled [specific detail].\n\nI'm a [year] CS student building with [stack]. I put together a quick [1-line proof/demo] for [their use case]: [link]\n\nIf you're looking for an intern who ships fast, would love 10 mins this week.",
        isLocked: true,
      },
      {
        title: 'One-line proof follow-up',
        description: 'What to send instead of “just checking in” — word for word.',
        previewSnippet:
          '[Name] — built this last night thinking about [their problem]: [link]. Happy to walk you through it in 10 minutes.',
        fullContent:
          '[Name] — built a small [feature/prototype] last night thinking about [their product bottleneck]: [live link]\n\nNo rush, just wanted to show how I’d tackle it.',
        isLocked: true,
      },
      {
        title: 'Overnight build brief',
        description: 'How to scope a one-night project a founder actually opens.',
        previewSnippet:
          'Pick: [their product surface] · Scope: [one feature] · Ship: [live link + 60s demo]…',
        fullContent:
          '1. Pick one visible friction point in their product.\n2. Cut auth, settings, and dashboards — build only the core workflow.\n3. Deploy to a public URL and record a 45-second Loom/MP4.\n4. Put the live link in the first line of your message.',
        isLocked: true,
      },
    ],
  },
  {
    issueNumber: '#002',
    slug: 'project-post-that-turned-into-interview-calls',
    title: 'The project post that turned into interview calls',
    headline: 'Stop posting “I built a clone.” Frame the problem it solves.',
    summary:
      'How a 3rd-year student turned an ignored weekend side project into 3 startup interview calls in 48 hours — by rewriting the hook, recording a 40-second demo, and DMing founders who engaged.',
    personName: 'Preview Issue #002',
    company: 'Early-Stage SaaS',
    category: 'internship',
    categoryLabel: 'Internship win · Free Preview',
    metaTag: 'Free preview · Template + script',
    source: 'Founding library preview',
    status: 'published',
    isFeatured: false,
    order: 2,
    stats: [
      { value: '40s', label: 'Screen recording demo' },
      { value: '18k', label: 'Post impressions' },
      { value: '14', label: 'Warm founder DMs' },
      { value: '3', label: 'Interview calls booked' },
    ],
    storyTimeline: [
      {
        stepNumber: 1,
        when: 'The mistake',
        title: 'Posted a GitHub link with zero context',
        description:
          'First post said “Built an expense tracker in MERN! Check it out.” Result: 12 likes from friends, zero recruiter views.',
      },
      {
        stepNumber: 2,
        when: 'The reframe',
        title: 'Rebuilt the hook around a real pain',
        description:
          'Instead of listing tech stack first, opened with the exact problem: “Splitwise paywalls hit us on a college trip, so I built a zero-limit split tool in 36 hours.”',
      },
      {
        stepNumber: 3,
        when: 'The proof',
        title: 'Attached a 40-second raw video demo',
        description:
          'No intro slide, no music. Screen recording started at second 1 showing the working flow on a phone and desktop.',
      },
      {
        stepNumber: 4,
        when: 'The outreach',
        title: 'Messaged everyone who liked or commented',
        description:
          'Sent a short 2-line DM to founders and engineers who reacted: thanked them and asked for 1 piece of product feedback.',
      },
      {
        stepNumber: 5,
        when: 'The result',
        title: '3 interview calls in 48 hours',
        description:
          'Two startup founders asked for his resume directly in the thread and invited him to a technical chat that week.',
      },
    ],
    whyItMatters: [
      'Recruiters scroll LinkedIn on phones — a 40s video plays instantly without clicking a GitHub link.',
      'Leading with “why” beats leading with “MERN stack” every single time.',
      'Engagement on your post is a warm list of leads waiting for a 2-line DM.',
      'You can apply this reframe to an existing project you already finished.',
    ],
    patternFormula: [
      {
        number: '01',
        title: 'Problem first, stack second',
        description: 'Nobody hires a React app; they hire someone who noticed a friction point and shipped a fix.',
      },
      {
        number: '02',
        title: 'Show the product in the first 3 seconds',
        description: 'Skip “Hey LinkedIn fam!” and start the video directly on the working UI.',
      },
      {
        number: '03',
        title: 'Trade feedback for conversations',
        description: 'Asking “what would you break or change?” gets way higher reply rates than “are you hiring?”',
      },
    ],
    honestCaveat:
      'One post won’t go viral on command. The leverage comes from doing this for 3–4 focused builds and DMing every relevant person who engages.',
    actionPlan: [
      { day: 1, title: 'Pick one finished project', description: 'Choose the project with the clearest visual flow.' },
      { day: 2, title: 'Write 3 problem-first hooks', description: 'Draft hooks that explain who it helps in one sentence.' },
      { day: 3, title: 'Record a 40s raw demo', description: 'Capture the core workflow cleanly with zero fluff.' },
      { day: 4, title: 'Publish + link in comments', description: 'Post the video natively and drop live + repo links in comment #1.' },
      { day: 5, title: 'Reply to every comment fast', description: 'Keep the thread alive in the first 2 hours.' },
      { day: 6, title: 'DM relevant profile viewers', description: 'Send a short, no-pressure feedback ask to engineers/founders.' },
      { day: 7, title: 'Log what got clicks', description: 'Save the best-performing framing for your portfolio card.' },
    ],
    templates: [
      {
        title: 'Problem-first LinkedIn hook',
        description: 'The 4-line post structure that turns a repo into a story.',
        previewSnippet: 'I got tired of [pain point], so I spent [time] building [solution]…',
        fullContent: '',
        isLocked: true,
      },
      {
        title: 'Warm reaction DM',
        description: 'What to send people who liked or viewed your demo post.',
        previewSnippet: 'Hey [Name], thanks for checking out [Project] — curious what you’d improve first?',
        fullContent: '',
        isLocked: true,
      },
    ],
  },
  {
    issueNumber: 'DB-003',
    slug: 'anatomy-of-build-in-public-post',
    title: 'Anatomy of a build-in-public post that travelled',
    headline: 'The 4-line structure you can reuse for any project',
    summary:
      'Why this format gets saved and shared by other devs, and the 4-line structure you can reuse for any project.',
    personName: 'Research Queue #003',
    company: 'LinkedIn',
    category: 'linkedin',
    categoryLabel: 'LinkedIn growth',
    metaTag: 'Hook bank inside',
    source: 'Founding library queue',
    status: 'upcoming',
    isFeatured: false,
    order: 3,
    stats: [],
    storyTimeline: [],
    whyItMatters: [],
    patternFormula: [],
    honestCaveat: '',
    actionPlan: [],
    templates: [],
  },
  {
    issueNumber: 'DB-004',
    slug: 'portfolio-teardown-coursework-to-hire-me',
    title: 'Portfolio teardown: from coursework list to hire-me page',
    headline: 'What recruiters skim for in 30 seconds',
    summary:
      'Section by section: what to cut, what to move up, and the one-line project descriptions recruiters skim for.',
    personName: 'Research Queue #004',
    company: 'Portfolios',
    category: 'projects',
    categoryLabel: 'Projects & portfolio',
    metaTag: 'Checklist included',
    source: 'Founding library queue',
    status: 'upcoming',
    isFeatured: false,
    order: 4,
    stats: [],
    storyTimeline: [],
    whyItMatters: [],
    patternFormula: [],
    honestCaveat: '',
    actionPlan: [],
    templates: [],
  },
  {
    issueNumber: 'DB-005',
    slug: 'referral-ask-without-sounding-desperate',
    title: "The referral ask that didn't sound desperate",
    headline: 'Timing, wording, and proof attached',
    summary:
      'Timing, wording, and the proof attached — a fill-in-the-blank message modelled on one that got a yes.',
    personName: 'Research Queue #005',
    company: 'Referrals',
    category: 'internship',
    categoryLabel: 'Internship win',
    metaTag: 'Copy-paste script',
    source: 'Founding library queue',
    status: 'upcoming',
    isFeatured: false,
    order: 5,
    stats: [],
    storyTimeline: [],
    whyItMatters: [],
    patternFormula: [],
    honestCaveat: '',
    actionPlan: [],
    templates: [],
  },
  {
    issueNumber: 'DB-006',
    slug: 'commenting-your-way-into-a-niche',
    title: 'Commenting your way into a niche (30 min/day)',
    headline: 'Get noticed by founders before you ever post',
    summary:
      'The comment strategy students use to get noticed by founders and hiring managers before they ever post.',
    personName: 'Research Queue #006',
    company: 'LinkedIn',
    category: 'linkedin',
    categoryLabel: 'LinkedIn growth',
    metaTag: 'Daily routine',
    source: 'Founding library queue',
    status: 'upcoming',
    isFeatured: false,
    order: 6,
    stats: [],
    storyTimeline: [],
    whyItMatters: [],
    patternFormula: [],
    honestCaveat: '',
    actionPlan: [],
    templates: [],
  },
  {
    issueNumber: 'DB-007',
    slug: 'picking-a-hire-worthy-mern-project',
    title: "Picking a project that's actually hire-worthy",
    headline: 'Scope a MERN project in two weekends',
    summary:
      'How to scope a MERN project that shows real skills in two weekends — and present it like production work.',
    personName: 'Research Queue #007',
    company: 'Full-Stack MERN',
    category: 'projects',
    categoryLabel: 'Projects & portfolio',
    metaTag: 'Build plan inside',
    source: 'Founding library queue',
    status: 'upcoming',
    isFeatured: false,
    order: 7,
    stats: [],
    storyTimeline: [],
    whyItMatters: [],
    patternFormula: [],
    honestCaveat: '',
    actionPlan: [],
    templates: [],
  },
];

export const initialPortfolioService = {
  key: 'default',
  chipText: 'Now booking portfolio builds',
  heroTitlePrefix: 'Your resume is a PDF. Your competition has',
  heroTitleHighlight: 'a link.',
  heroLede:
    "I'm Karan OCH — 3rd-year B.Tech CS student, full-stack MERN developer. I build fast, custom portfolio websites for students and creators whose work deserves better than a Drive link nobody opens.",
  basePrice: 7999,
  currencySymbol: '₹',
  pricingNote:
    'One clear starting point. Extras — blog, music/media page, services section, contact form — are estimated below and confirmed in a fixed quote from your brief.',
  showcaseUrl: 'https://ohiocodehunter.com',
  githubUrl: 'https://github.com/ohiocodehunter',
  beforeAfter: {
    beforeTag: 'Before — resume_final_v7.pdf',
    beforeTitle: 'Buried in a downloads folder.',
    beforeDesc:
      "Plain text, broken formatting on phones, projects described in one line each. Opened once, if you're lucky.",
    afterTag: 'After — yourname.dev',
    afterTitle: 'One link. Instantly hireable.',
    afterDesc:
      'Your best work up front, story and proof in 30 seconds, resume and contact one tap away — on any phone, anywhere.',
  },
  includedFeatures: [
    {
      title: 'A custom-designed portfolio site',
      description: 'designed around you and your work.',
    },
    {
      title: 'Home, projects, about & contact',
      description: 'structured so visitors find the good stuff fast.',
    },
    {
      title: 'Mobile-first layout',
      description: "most people open your link on a phone; that's where it shines first.",
    },
    {
      title: 'Your links wired in',
      description: 'resume, GitHub, LinkedIn and socials, one tap from anywhere.',
    },
    {
      title: 'Fast, lightweight build',
      description: 'no page-builder bloat slowing your first impression.',
    },
    {
      title: 'Launch help',
      description: 'getting it live, plus how to update it as your work grows.',
    },
  ],
  roles: [
    {
      value: 'Student applying for internships/jobs',
      label: 'Student',
      roleSubtitle: 'Developer · builder · open to internships',
    },
    {
      value: 'Content creator',
      label: 'Creator',
      roleSubtitle: 'Creator · storyteller · open to collabs',
    },
    {
      value: 'Freelancer',
      label: 'Freelancer',
      roleSubtitle: 'Freelancer · available for projects',
    },
    {
      value: 'Other',
      label: 'Other',
      roleSubtitle: 'Builder · open to opportunities',
    },
  ],
  estimatorSections: [
    { label: 'Projects', value: 'Projects', price: 0, defaultSelected: true },
    { label: 'About / story', value: 'About / story', price: 0, defaultSelected: true },
    { label: 'Resume link', value: 'Resume / CV link', price: 0, defaultSelected: true },
    { label: 'Skills', value: 'Skills', price: 0, defaultSelected: false },
    { label: 'Blog', value: 'Blog / writing', price: 2999, defaultSelected: false },
    { label: 'Music / media', value: 'Music / media page', price: 1999, defaultSelected: false },
    { label: 'Services', value: 'Services / pricing', price: 1499, defaultSelected: false },
    { label: 'Contact form', value: 'Contact form', price: 999, defaultSelected: false },
  ],
  timelineOptions: [
    { label: 'No fixed deadline', rushFee: 0 },
    { label: 'Within a month', rushFee: 0 },
    { label: 'Within 2 weeks (priority build)', rushFee: 999 },
    { label: 'As soon as possible (rush build)', rushFee: 1999 },
  ],
  processSteps: [
    {
      number: '01',
      title: 'Send your brief',
      description: 'Use the estimator above — two minutes, and the message writes itself.',
    },
    {
      number: '02',
      title: 'Get a fixed quote',
      description: "Scope, price and timeline in writing. Nothing starts until you're happy with all three.",
    },
    {
      number: '03',
      title: 'I build, you review',
      description: 'You see the real site taking shape and give feedback on it — not a static mockup.',
    },
    {
      number: '04',
      title: 'Launch and share',
      description: 'Your link goes live for your resume, LinkedIn and bio. Then it works while you sleep.',
    },
  ],
  faqs: [
    {
      question: 'What do you need from me to start?',
      answer:
        "Your name, what you do, your best projects or work samples, and your links (resume, GitHub, LinkedIn, socials). If your content isn't polished yet, send what you have — shaping it is part of the build.",
    },
    {
      question: 'Is ₹7,999 the final price?',
      answer:
        "It's the starting price for the base build (home, projects, about, contact, links wired in). Extras like a blog or music page add the amounts shown in the estimator. Your fixed quote is confirmed in writing before work begins — you approve it first, and it doesn't creep up mid-build.",
    },
    {
      question: 'What about a domain and hosting?',
      answer:
        "Those are separate from the build fee and depend on what you choose (a custom domain usually costs a few hundred rupees a year). I'll explain your options in the quote and help you set it up — the accounts stay in your name.",
    },
    {
      question: 'Can I update the site myself later?',
      answer:
        "Yes. At launch I'll show you how the site is put together and how to swap in new projects and links. If you'd rather I handle updates, we can agree that separately.",
    },
    {
      question: 'Will this guarantee me an internship or clients?',
      answer:
        "No — and be wary of anyone who promises that. A good portfolio makes your work easy to see and easy to share, so the effort you've already put in actually gets noticed. The rest is your work, presented properly.",
    },
    {
      question: 'Who builds my site?',
      answer:
        "Me — Karan OCH, a 3rd-year B.Tech CS student and full-stack MERN developer. You're hiring the person whose portfolio you just looked at, not an agency that hands you off to someone else.",
    },
  ],
};

export const initialPortfolioProjects = [
  {
    title: 'pulseFitX',
    tag: 'Featured build',
    ghostCode: 'pF',
    description: 'One of the featured projects on my portfolio at ohiocodehunter.com.',
    liveUrl: 'https://ohiocodehunter.com',
    repoUrl: 'https://github.com/ohiocodehunter',
    techStack: ['React', 'Node.js', 'MongoDB'],
    order: 1,
    isVisible: true,
  },
  {
    title: 'KenOS',
    tag: 'Featured build',
    ghostCode: 'K',
    description: 'One of the featured projects on my portfolio at ohiocodehunter.com.',
    liveUrl: 'https://ohiocodehunter.com',
    repoUrl: 'https://github.com/ohiocodehunter',
    techStack: ['React', 'Tailwind', 'UI Systems'],
    order: 2,
    isVisible: true,
  },
  {
    title: 'XORA',
    tag: 'Featured build',
    ghostCode: 'X',
    description: 'One of the featured projects on my portfolio at ohiocodehunter.com.',
    liveUrl: 'https://ohiocodehunter.com',
    repoUrl: 'https://github.com/ohiocodehunter',
    techStack: ['React', 'Framer Motion', 'Tailwind'],
    order: 3,
    isVisible: true,
  },
  {
    title: 'Cara',
    tag: 'Featured build',
    ghostCode: 'Ca',
    description: 'One of the featured projects on my portfolio at ohiocodehunter.com.',
    liveUrl: 'https://ohiocodehunter.com',
    repoUrl: 'https://github.com/ohiocodehunter',
    techStack: ['HTML/CSS', 'JavaScript', 'E-commerce'],
    order: 4,
    isVisible: true,
  },
];

export const initialSiteSettings = {
  key: 'default',
  brandName: 'Karan OCH',
  brandTagline: 'Build · Learn · Ship',
  contactEmail: 'evercoderbykaran@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/ohiocodehunter',
  twitterUrl: 'https://x.com/ohiocodehunter',
  whatsappNumber: '',
  githubUrl: 'https://github.com/ohiocodehunter',
  homeTickers: [
    'Issue #001 is out — read the teardown',
    'Founding waitlist open · ₹499/month',
    'Portfolio builds from ₹7,999',
    'No guru. No guarantees. Just patterns.',
    'Built in public by Karan OCH',
  ],
  devTickers: [
    'Internship teardowns',
    'LinkedIn hooks',
    'Outreach scripts',
    'Portfolio structure',
    'Project build plans',
    'Referral asks',
    'README that sells',
    'Build in public',
  ],
  portfolioTickers: [
    'Students applying for internships',
    'Creators posting & pitching',
    'Freelancers selling a skill',
    'One link for LinkedIn, resume & DMs',
    'Mobile-first · fast · custom',
  ],
  proofCells: [
    { number: '4', emphasis: '', label: 'Live projects shipped — pulseFitX · KenOS · XORA · Cara' },
    { number: '#001', emphasis: '', label: "Real breakdown published — Ninad Naik's internship win" },
    { number: '100', emphasis: '+', label: 'Cold messages studied in Issue #001 alone' },
    { number: '0', emphasis: '', label: 'Fake testimonials, member counts or guarantees' },
    { number: '1', emphasis: 'st', label: 'Internship still being chased — in public, with you' },
  ],
  devMonthlyPrice: 499,
  devValueStack: [
    {
      title: 'Weekly breakdowns',
      description: 'One student winner dissected — story, pattern, caveats, sources.',
      frequency: '4× / month',
    },
    {
      title: 'Copy-this templates',
      description: 'Cold messages, proof follow-ups, hooks, referral asks — fill in the blanks.',
      frequency: 'Every issue',
    },
    {
      title: '7-day action plans',
      description: 'Each breakdown ends with your version, day by day, like Issue #001 above.',
      frequency: 'Every issue',
    },
    {
      title: 'Full library access',
      description: 'Every past breakdown and template, searchable when you need it.',
      frequency: 'Always on',
    },
    {
      title: "Vote on what's next",
      description: 'Founding members pick upcoming breakdowns and template drops.',
      frequency: 'Founding perk',
    },
  ],
  devFaqs: [
    {
      question: 'Is Dev Breakdowns live yet?',
      answer:
        "Issue #001 is published and readable on this page. The paid library is being validated first — that's why there's a waitlist, not a checkout. Joining is free, and waitlist members get first access at the founding price.",
    },
    {
      question: "Wait — you don't have an internship yet. Why should I listen?",
      answer:
        "Correct, I don't — yet. I'm Karan, a 3rd-year B.Tech CS student and MERN developer, and Dev Breakdowns is research, not guru teaching. Every week I study one student developer who did land an internship — their posts, portfolio, projects and timeline — and break down what worked, with sources. I'm applying the same patterns to my own journey in public. You're paying for saved research time, patterns and templates, not for my result. My proof of building is pulseFitX, KenOS, XORA, Cara and ohiocodehunter.com.",
    },
    {
      question: 'How much will it cost?',
      answer:
        'The founding price is ₹499/month (about ₹17/day), locked in for waitlist members for as long as they stay subscribed. The public price will be higher after the founding cohort. No payment is taken today.',
    },
    {
      question: 'What exactly do I get each month?',
      answer:
        'Four breakdowns — one per week — of student developers who got internships, grew on LinkedIn, or built hire-worthy projects. Each includes the story, the pattern, honest caveats, a 7-day action plan and fill-in-the-blank templates, plus access to the full past library.',
    },
    {
      question: 'Who is this for?',
      answer:
        'Students and early-career developers — especially in India — who can code but feel invisible: no replies, no referrals, no interview calls. If you’re preparing for placements or internship season, this is built for you.',
    },
    {
      question: 'Will this guarantee me an internship?',
      answer:
        "No — never. Be wary of anyone who promises that, especially someone still chasing their own first internship. What you get is researched patterns that worked for students like us, with sources and templates to act on them faster. The work — and the outcome — is still yours.",
    },
    {
      question: 'How do I actually join right now?',
      answer:
        'Fill in the waitlist form above. Your founding seat request is stored straight in our MongoDB waitlist so your spot is genuinely recorded.',
    },
  ],
  founderBio: {
    name: 'Karan OCH',
    subtitle: '3rd-year B.Tech CS · full-stack MERN developer',
    statusLine: 'Status: chasing internship #1, in public',
    headline: "Hi, I'm Karan. I don't have an internship yet.",
    quote:
      '“Every week I study one student developer who did land one — their posts, portfolio, projects, timeline — and I break down exactly what worked. I\'m applying the same patterns to my own journey, in public.”',
    objectionQ: "“You don't even have an internship — why listen to you?”",
    objectionA:
      "Correct — that's exactly why I do this. I'm not teaching from success; I'm researching people who succeeded and saving you the hours of studying them yourself. Watch whether it works for me, too. If it doesn't, you'll see that in public as well.",
  },
  seo: {
    siteUrl: '',
    defaultTitle: 'Karan OCH — Dev Breakdowns & Custom Portfolio Studio',
    defaultDescription:
      'Dev Breakdowns: weekly research into student developers who landed internships. Portfolio Service: fast, custom portfolio websites for students, developers, and creators by Karan OCH.',
    keywords:
      'Karan OCH, Dev Breakdowns, student developer portfolio, custom portfolio website India, MERN developer portfolio, internship outreach patterns, ohiocodehunter',
    ogImageUrl: '/og-card.png',
    twitterHandle: '@ohiocodehunter',
    googleVerification: '',
    homeTitle: 'Karan OCH — Dev Breakdowns & Custom Portfolio Studio',
    homeDescription:
      'Weekly teardowns of student developers who landed internships, plus custom mobile-first portfolio websites built for students and creators.',
    devTitle: 'Dev Breakdowns — Internship Teardowns & Playbooks | Karan OCH',
    devDescription:
      'Weekly research dissecting real student developers who landed internships — outreach scripts, 7-day action plans, and templates with sources.',
    portfolioTitle: 'Portfolio Service — Custom Websites for Devs & Creators | Karan OCH',
    portfolioDescription:
      'Get a fast, custom, mobile-first portfolio website built around your projects and links. Estimate your build live and get a fixed quote in writing.',
  },
};

let seedPromise = null;

/**
 * Ensures initial MongoDB documents exist when the database is empty.
 */
export async function ensureSeeded({ force = false } = {}) {
  if (!force && seedPromise) return seedPromise;

  seedPromise = (async () => {
    const breakdownCount = await Breakdown.countDocuments();
    if (force || breakdownCount === 0) {
      if (force) await Breakdown.deleteMany({});
      await Breakdown.insertMany(initialBreakdowns);
    }

    const serviceExists = await PortfolioService.findOne({ key: 'default' });
    if (force || !serviceExists) {
      await PortfolioService.findOneAndUpdate(
        { key: 'default' },
        initialPortfolioService,
        { upsert: true, new: true }
      );
    }

    const projectCount = await PortfolioProject.countDocuments();
    if (force || projectCount === 0) {
      if (force) await PortfolioProject.deleteMany({});
      await PortfolioProject.insertMany(initialPortfolioProjects);
    }

    const settingsExists = await SiteSettings.findOne({ key: 'default' });
    if (force || !settingsExists) {
      await SiteSettings.findOneAndUpdate(
        { key: 'default' },
        initialSiteSettings,
        { upsert: true, new: true }
      );
    }
  })().catch((err) => {
    seedPromise = null;
    throw err;
  });

  return seedPromise;
}
