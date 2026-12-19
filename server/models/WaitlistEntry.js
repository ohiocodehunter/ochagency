import mongoose from 'mongoose';

const waitlistEntrySchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: '' },
    email: { type: String, required: true, trim: true, lowercase: true },
    goal: { type: String, default: 'Landing an internship' },
    status: {
      type: String,
      enum: ['pending', 'invited', 'active', 'archived'],
      default: 'pending',
    },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

export const WaitlistEntry =
  mongoose.models.WaitlistEntry ||
  mongoose.model('WaitlistEntry', waitlistEntrySchema);
