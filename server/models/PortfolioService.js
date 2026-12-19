import mongoose from 'mongoose';

const portfolioServiceSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    chipText: { type: String, default: 'Now booking portfolio builds' },
    heroTitlePrefix: {
      type: String,
      default: 'Your resume is a PDF. Your competition has',
    },
    heroTitleHighlight: { type: String, default: 'a link.' },
    heroLede: {
      type: String,
      default:
        "I'm Karan OCH — 3rd-year B.Tech CS student, full-stack MERN developer. I build fast, custom portfolio websites for students and creators whose work deserves better than a Drive link nobody opens.",
    },
    basePrice: { type: Number, default: 7999 },
    currencySymbol: { type: String, default: '₹' },
    pricingNote: {
      type: String,
      default:
        'One clear starting point. Extras — blog, music/media page, services section, contact form — are estimated below and confirmed in a fixed quote from your brief.',
    },
    showcaseUrl: { type: String, default: 'https://ohiocodehunter.com' },
    githubUrl: { type: String, default: 'https://github.com/ohiocodehunter' },
    beforeAfter: {
      beforeTag: { type: String, default: 'Before — resume_final_v7.pdf' },
      beforeTitle: { type: String, default: 'Buried in a downloads folder.' },
      beforeDesc: {
        type: String,
        default:
          "Plain text, broken formatting on phones, projects described in one line each. Opened once, if you're lucky.",
      },
      afterTag: { type: String, default: 'After — yourname.dev' },
      afterTitle: { type: String, default: 'One link. Instantly hireable.' },
      afterDesc: {
        type: String,
        default:
          'Your best work up front, story and proof in 30 seconds, resume and contact one tap away — on any phone, anywhere.',
      },
    },
    includedFeatures: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
      },
    ],
    roles: [
      {
        value: { type: String, required: true },
        label: { type: String, required: true },
        roleSubtitle: { type: String, required: true },
      },
    ],
    estimatorSections: [
      {
        label: { type: String, required: true },
        value: { type: String, required: true },
        price: { type: Number, default: 0 },
        defaultSelected: { type: Boolean, default: false },
      },
    ],
    timelineOptions: [
      {
        label: { type: String, required: true },
        rushFee: { type: Number, default: 0 },
      },
    ],
    processSteps: [
      {
        number: { type: String, required: true },
        title: { type: String, required: true },
        description: { type: String, required: true },
      },
    ],
    faqs: [
      {
        question: { type: String, required: true },
        answer: { type: String, required: true },
      },
    ],
  },
  { timestamps: true }
);

export const PortfolioService =
  mongoose.models.PortfolioService ||
  mongoose.model('PortfolioService', portfolioServiceSchema);
