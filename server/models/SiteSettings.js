import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    brandName: { type: String, default: 'Karan OCH' },
    brandTagline: { type: String, default: 'Build · Learn · Ship' },
    contactEmail: { type: String, default: 'evercoderbykaran@gmail.com' },
    linkedinUrl: { type: String, default: 'https://www.linkedin.com/in/ohiocodehunter' },
    twitterUrl: { type: String, default: 'https://x.com/ohiocodehunter' },
    whatsappNumber: { type: String, default: '' },
    githubUrl: { type: String, default: 'https://github.com/ohiocodehunter' },
    homeTickers: { type: [String], default: [] },
    devTickers: { type: [String], default: [] },
    portfolioTickers: { type: [String], default: [] },
    proofCells: [
      {
        number: { type: String, required: true },
        emphasis: { type: String, default: '' },
        label: { type: String, required: true },
      },
    ],
    devMonthlyPrice: { type: Number, default: 499 },
    devValueStack: [
      {
        title: { type: String, required: true },
        description: { type: String, required: true },
        frequency: { type: String, required: true },
      },
    ],
    devFaqs: [
      {
        question: { type: String, required: true },
        answer: { type: String, required: true },
      },
    ],
    founderBio: {
      name: { type: String, default: 'Karan OCH' },
      subtitle: {
        type: String,
        default: '3rd-year B.Tech CS · full-stack MERN developer',
      },
      statusLine: {
        type: String,
        default: 'Status: chasing internship #1, in public',
      },
      headline: {
        type: String,
        default: "Hi, I'm Karan. I don't have an internship yet.",
      },
      quote: {
        type: String,
        default:
          'Every week I study one student developer who did land one — their posts, portfolio, projects, timeline — and I break down exactly what worked. I’m applying the same patterns to my own journey, in public.',
      },
      objectionQ: {
        type: String,
        default: "“You don't even have an internship — why listen to you?”",
      },
      objectionA: {
        type: String,
        default:
          "Correct — that's exactly why I do this. I'm not teaching from success; I'm researching people who succeeded and saving you the hours of studying them yourself. Watch whether it works for me, too. If it doesn't, you'll see that in public as well.",
      },
    },
  },
  { timestamps: true }
);

export const SiteSettings =
  mongoose.models.SiteSettings ||
  mongoose.model('SiteSettings', siteSettingsSchema);
