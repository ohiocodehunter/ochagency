import mongoose from 'mongoose';

const loginAttemptSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  attempts: { type: Number, default: 0 },
  windowStart: { type: Date, default: Date.now },
  blockedUntil: { type: Date, default: null },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 60 * 60 * 1000),
    index: { expireAfterSeconds: 0 },
  },
});

export const LoginAttempt =
  mongoose.models.LoginAttempt || mongoose.model('LoginAttempt', loginAttemptSchema);
