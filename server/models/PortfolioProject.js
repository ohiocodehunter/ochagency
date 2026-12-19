import mongoose from 'mongoose';

const portfolioProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    tag: { type: String, default: 'Featured build' },
    ghostCode: { type: String, default: 'OCH' },
    description: { type: String, required: true },
    liveUrl: { type: String, default: 'https://ohiocodehunter.com' },
    repoUrl: { type: String, default: 'https://github.com/ohiocodehunter' },
    techStack: { type: [String], default: [] },
    order: { type: Number, default: 1 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const PortfolioProject =
  mongoose.models.PortfolioProject ||
  mongoose.model('PortfolioProject', portfolioProjectSchema);
