import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import { connectDB } from './db.js';
import { ensureSeeded } from './seedData.js';
import { Breakdown } from './models/Breakdown.js';
import { PortfolioService } from './models/PortfolioService.js';
import { PortfolioProject } from './models/PortfolioProject.js';
import { SiteSettings } from './models/SiteSettings.js';
import { WaitlistEntry } from './models/WaitlistEntry.js';
import { PortfolioEnquiry } from './models/PortfolioEnquiry.js';
import {
  getAdminCredentials,
  getJwtSecret,
  requireAdmin,
} from './middleware/auth.js';
import {
  checkLoginRateLimit,
  recordFailedLogin,
  clearLoginRateLimit,
} from './middleware/rateLimit.js';

const app = express();
app.set('trust proxy', 1);

app.use(
  cors({
    origin: process.env.CLIENT_URL ? [process.env.CLIENT_URL, 'http://localhost:5173'] : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

// Normalize Netlify Function path prefix so /api/* routes always match
app.use((req, _res, next) => {
  if (req.url.startsWith('/.netlify/functions/api')) {
    req.url = '/api' + req.url.slice('/.netlify/functions/api'.length);
    if (req.url === '/api') req.url = '/api/';
  }
  next();
});

// Ensure MongoDB connection and initial seed before handling API routes
async function withDB(req, res, next) {
  if (req.path === '/api/ping') return next();
  try {
    await connectDB();
    await ensureSeeded();
    next();
  } catch (err) {
    console.error('Database error:', err.message);
    res.status(503).json({
      error: 'Database unavailable',
      details: err.message,
    });
  }
}

app.get('/api/ping', (_req, res) => {
  res.json({ ok: true, service: 'karan-och-api' });
});

// Auth routes (verify admin credentials with brute-force rate limiting)
app.post('/api/auth/login', async (req, res) => {
  try {
    const limit = await checkLoginRateLimit(req);
    if (!limit.allowed) {
      res.set('Retry-After', String(limit.retryAfterSeconds));
      return res.status(429).json({
        error: limit.message,
        retryAfterSeconds: limit.retryAfterSeconds,
      });
    }

    const { email = '', password = '' } = req.body || {};
    const admin = getAdminCredentials();

    if (
      String(email).trim().toLowerCase() !== admin.email.toLowerCase() ||
      String(password) !== admin.password
    ) {
      const state = await recordFailedLogin(req);
      if (state.blocked) {
        res.set('Retry-After', String(state.retryAfterSeconds));
        return res.status(429).json({
          error: 'Too many failed login attempts. Try again in 15 minutes.',
          retryAfterSeconds: state.retryAfterSeconds,
        });
      }
      return res.status(401).json({
        error: `Invalid admin email or password. ${state.remaining} attempt${state.remaining === 1 ? '' : 's'} left.`,
      });
    }

    await clearLoginRateLimit(req);

    const token = jwt.sign(
      { email: admin.email, role: 'admin' },
      getJwtSecret(),
      { expiresIn: '7d' }
    );

    res.json({
      ok: true,
      token,
      admin: { email: admin.email },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', requireAdmin, (req, res) => {
  res.json({ ok: true, admin: { email: req.admin.email } });
});

app.use(withDB);

app.get('/api/health', async (_req, res) => {
  res.json({
    ok: true,
    database: 'connected',
    timestamp: new Date().toISOString(),
  });
});

// Public bootstrap: fetches all dynamic content for the site
app.get('/api/bootstrap', async (_req, res) => {
  try {
    const [breakdowns, portfolioService, projects, settings] = await Promise.all([
      Breakdown.find({ status: { $ne: 'draft' } }).sort({ isFeatured: -1, order: 1, createdAt: -1 }),
      PortfolioService.findOne({ key: 'default' }),
      PortfolioProject.find({ isVisible: true }).sort({ order: 1, createdAt: 1 }),
      SiteSettings.findOne({ key: 'default' }),
    ]);

    res.json({
      breakdowns,
      portfolioService,
      projects,
      settings,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public Breakdowns endpoints
app.get('/api/breakdowns', async (req, res) => {
  try {
    const filter = { status: { $ne: 'draft' } };
    if (req.query.category && req.query.category !== 'all') {
      filter.category = req.query.category;
    }
    const items = await Breakdown.find(filter).sort({ isFeatured: -1, order: 1, createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/breakdowns/:slug', async (req, res) => {
  try {
    const item = await Breakdown.findOne({ slug: req.params.slug, status: { $ne: 'draft' } });
    if (!item) return res.status(404).json({ error: 'Breakdown not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public Waitlist submission
app.post('/api/waitlist', async (req, res) => {
  try {
    const { name = '', email = '', goal = 'Landing an internship' } = req.body || {};
    const cleanEmail = String(email).trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      return res.status(400).json({
        error: 'Please enter a valid email address so we can reach you when doors open.',
      });
    }

    const existing = await WaitlistEntry.findOne({ email: cleanEmail });
    if (existing) {
      existing.name = String(name).trim() || existing.name;
      existing.goal = String(goal || existing.goal);
      await existing.save();
      return res.status(200).json({
        ok: true,
        alreadyJoined: true,
        entry: existing,
        message: 'Your founding waitlist spot is already saved and updated.',
      });
    }

    const entry = await WaitlistEntry.create({
      name: String(name).trim(),
      email: cleanEmail,
      goal: String(goal || 'Landing an internship'),
    });

    res.status(201).json({
      ok: true,
      alreadyJoined: false,
      entry,
      message: 'Founding waitlist spot saved in MongoDB.',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public Portfolio Enquiry / Brief submission
app.post('/api/enquiries', async (req, res) => {
  try {
    const {
      name = '',
      email = '',
      role = '',
      goal = '',
      selectedSections = [],
      links = '',
      timeline = '',
      notes = '',
      estimatedLow = 7999,
      estimatedHigh = 9999,
      generatedMessage = '',
    } = req.body || {};

    if (!String(name).trim() && !String(email).trim() && !String(goal).trim()) {
      return res.status(400).json({
        error: 'Please add at least your name, email, or goal before saving your brief.',
      });
    }

    const enquiry = await PortfolioEnquiry.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      role: String(role),
      goal: String(goal).trim(),
      selectedSections: Array.isArray(selectedSections) ? selectedSections : [],
      links: String(links).trim(),
      timeline: String(timeline),
      notes: String(notes).trim(),
      estimatedLow: Number(estimatedLow) || 7999,
      estimatedHigh: Number(estimatedHigh) || 9999,
      generatedMessage: String(generatedMessage),
    });

    res.status(201).json({
      ok: true,
      enquiry,
      message: 'Your portfolio brief has been saved. Karan will review and reply with a fixed quote.',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------- ADMIN ROUTES ----------------
app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
  try {
    const [breakdowns, portfolioService, projects, settings, waitlist, enquiries] =
      await Promise.all([
        Breakdown.find({}).sort({ isFeatured: -1, order: 1, createdAt: -1 }),
        PortfolioService.findOne({ key: 'default' }),
        PortfolioProject.find({}).sort({ order: 1, createdAt: 1 }),
        SiteSettings.findOne({ key: 'default' }),
        WaitlistEntry.find({}).sort({ createdAt: -1 }),
        PortfolioEnquiry.find({}).sort({ createdAt: -1 }),
      ]);

    res.json({
      breakdowns,
      portfolioService,
      projects,
      settings,
      waitlist,
      enquiries,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Breakdowns CRUD
function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

app.post('/api/admin/breakdowns', requireAdmin, async (req, res) => {
  try {
    const data = { ...req.body };
    if (!data.slug) {
      data.slug = `${slugify(data.issueNumber || 'db')}-${slugify(data.title || Date.now())}`;
    }
    if (data.isFeatured) {
      await Breakdown.updateMany({}, { $set: { isFeatured: false } });
    }
    const created = await Breakdown.create(data);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/admin/breakdowns/:id', requireAdmin, async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.isFeatured) {
      await Breakdown.updateMany({ _id: { $ne: req.params.id } }, { $set: { isFeatured: false } });
    }
    const updated = await Breakdown.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ error: 'Breakdown not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch('/api/admin/breakdowns/:id/feature', requireAdmin, async (req, res) => {
  try {
    await Breakdown.updateMany({}, { $set: { isFeatured: false } });
    const updated = await Breakdown.findByIdAndUpdate(
      req.params.id,
      { isFeatured: true, status: 'published' },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Breakdown not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/admin/breakdowns/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await Breakdown.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Breakdown not found' });
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Portfolio Service Config
app.put('/api/admin/portfolio-service', requireAdmin, async (req, res) => {
  try {
    const payload = { ...req.body, key: 'default' };
    delete payload._id;
    const updated = await PortfolioService.findOneAndUpdate(
      { key: 'default' },
      payload,
      { new: true, upsert: true, runValidators: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Portfolio Projects CRUD
app.post('/api/admin/projects', requireAdmin, async (req, res) => {
  try {
    const created = await PortfolioProject.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/admin/projects/:id', requireAdmin, async (req, res) => {
  try {
    const updated = await PortfolioProject.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ error: 'Project not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/admin/projects/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await PortfolioProject.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Project not found' });
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Site Settings
app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  try {
    const payload = { ...req.body, key: 'default' };
    delete payload._id;
    const updated = await SiteSettings.findOneAndUpdate(
      { key: 'default' },
      payload,
      { new: true, upsert: true, runValidators: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Waitlist Management
app.patch('/api/admin/waitlist/:id', requireAdmin, async (req, res) => {
  try {
    const updated = await WaitlistEntry.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!updated) return res.status(404).json({ error: 'Waitlist entry not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/admin/waitlist/:id', requireAdmin, async (req, res) => {
  try {
    await WaitlistEntry.findByIdAndDelete(req.params.id);
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Portfolio Enquiries Management
app.patch('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
  try {
    const updated = await PortfolioEnquiry.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!updated) return res.status(404).json({ error: 'Enquiry not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
  try {
    await PortfolioEnquiry.findByIdAndDelete(req.params.id);
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Reset / Reseed defaults
app.post('/api/admin/reseed', requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded({ force: true });
    res.json({ ok: true, message: 'Database reseeded with default content.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default app;
