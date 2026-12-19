import mongoose from 'mongoose';

const statSchema = new mongoose.Schema(
  {
    value: { type: String, required: true },
    label: { type: String, required: true },
  },
  { _id: false }
);

const timelineStepSchema = new mongoose.Schema(
  {
    stepNumber: { type: Number, required: true },
    when: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
  },
  { _id: false }
);

const patternStepSchema = new mongoose.Schema(
  {
    number: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
  },
  { _id: false }
);

const actionDaySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
  },
  { _id: false }
);

const templateItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    previewSnippet: { type: String, default: '' },
    fullContent: { type: String, default: '' },
    isLocked: { type: Boolean, default: true },
  },
  { _id: false }
);

const breakdownSchema = new mongoose.Schema(
  {
    issueNumber: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    headline: { type: String, default: '' },
    summary: { type: String, required: true },
    personName: { type: String, default: '' },
    company: { type: String, default: '' },
    category: {
      type: String,
      enum: ['internship', 'linkedin', 'projects'],
      default: 'internship',
    },
    categoryLabel: { type: String, default: 'Internship win' },
    metaTag: { type: String, default: 'Template + script' },
    source: { type: String, default: 'Public post' },
    status: {
      type: String,
      enum: ['published', 'upcoming', 'draft'],
      default: 'upcoming',
    },
    isFeatured: { type: Boolean, default: false },
    order: { type: Number, default: 1 },
    stats: { type: [statSchema], default: [] },
    storyTimeline: { type: [timelineStepSchema], default: [] },
    whyItMatters: { type: [String], default: [] },
    patternFormula: { type: [patternStepSchema], default: [] },
    honestCaveat: { type: String, default: '' },
    actionPlan: { type: [actionDaySchema], default: [] },
    templates: { type: [templateItemSchema], default: [] },
  },
  { timestamps: true }
);

export const Breakdown =
  mongoose.models.Breakdown || mongoose.model('Breakdown', breakdownSchema);
