import mongoose from 'mongoose';

const portfolioEnquirySchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: '' },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, trim: true, default: '' },
    role: { type: String, default: 'Student applying for internships/jobs' },
    goal: { type: String, default: '' },
    selectedSections: { type: [String], default: [] },
    links: { type: String, default: '' },
    timeline: { type: String, default: 'No fixed deadline' },
    notes: { type: String, default: '' },
    estimatedLow: { type: Number, default: 7999 },
    estimatedHigh: { type: Number, default: 9999 },
    generatedMessage: { type: String, default: '' },
    status: {
      type: String,
      enum: ['new', 'quoted', 'in_progress', 'completed', 'archived'],
      default: 'new',
    },
    adminNotes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const PortfolioEnquiry =
  mongoose.models.PortfolioEnquiry ||
  mongoose.model('PortfolioEnquiry', portfolioEnquirySchema);
