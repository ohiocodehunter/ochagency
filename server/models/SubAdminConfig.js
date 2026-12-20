import mongoose from 'mongoose';

const subAdminConfigSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'default', unique: true },
    enabled: { type: Boolean, default: true },
    allowedEmail: { type: String, trim: true, lowercase: true, default: '' },
    permissions: {
      manageBreakdowns: { type: Boolean, default: true },
      managePortfolioService: { type: Boolean, default: false },
      manageProjects: { type: Boolean, default: false },
      viewLeads: { type: Boolean, default: true },
      manageLeads: { type: Boolean, default: false },
      manageSettings: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

export const SubAdminConfig =
  mongoose.models.SubAdminConfig ||
  mongoose.model('SubAdminConfig', subAdminConfigSchema);

export const DEFAULT_SUB_ADMIN_PERMISSIONS = {
  manageBreakdowns: true,
  managePortfolioService: false,
  manageProjects: false,
  viewLeads: true,
  manageLeads: false,
  manageSettings: false,
};
