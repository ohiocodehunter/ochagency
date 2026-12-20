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
import { SubAdminConfig } from './models/SubAdminConfig.js';
import {
  getAdminCredentials,
  getJwtSecret,
  getSubAdminConfig,
  requireAdmin,
  requirePermission,
  requireSuperAdmin,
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

// Auth routes (verify Super Admin or Sub-Admin credentials with rate limiting)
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

    const { email = '', password = '', mode = '' } = req.body || {};
    const cleanEmail = String(email).trim().toLowerCase();
    const rawPassword = String(password);
    const admin = getAdminCredentials();

    if (mode === 'subadmin' && !admin.subAdminPassword) {
      return res.status(500).json({
        error:
          'SUB_ADMIN_PASSWORD is not configured on the server. Add it in .env or Netlify Environment Variables and redeploy.',
      });
    }

    const isSuperAdmin =
      mode !== 'subadmin' &&
      cleanEmail === admin.email.toLowerCase() &&
      rawPassword === admin.password;

    let matchedRole = isSuperAdmin ? 'superadmin' : null;
    let resolvedEmail = admin.email;

    if (!matchedRole && admin.subAdminPassword && rawPassword === admin.subAdminPassword) {
      const subConfig = await getSubAdminConfig();
      if (!subConfig.enabled) {
        return res.status(403).json({
          error: 'Sub-admin access is currently disabled by the Super Admin.',
        });
      }

      const requiredSubEmail = (subConfig.allowedEmail || admin.subAdminEmail || '').trim().toLowerCase();
      if (requiredSubEmail && cleanEmail !== requiredSubEmail) {
        matchedRole = null;
      } else {
        matchedRole = 'subadmin';
        resolvedEmail = cleanEmail || requiredSubEmail || 'sub-admin';
      }
    }

    if (!matchedRole) {
      const state = await recordFailedLogin(req);
      if (state.blocked) {
        res.set('Retry-After', String(state.retryAfterSeconds));
        return res.status(429).json({
          error: 'Too many failed login attempts. Try again in 15 minutes.',
          retryAfterSeconds: state.retryAfterSeconds,
        });
      }
      return res.status(401).json({
        error: `Invalid login credentials. ${state.remaining} attempt${state.remaining === 1 ? '' : 's'} left.`,
      });
    }

    await clearLoginRateLimit(req);

    const token = jwt.sign(
      { email: resolvedEmail, role: matchedRole },
      getJwtSecret(),
      { expiresIn: '7d' }
    );

    res.json({
      ok: true,
      token,
      admin: { email: resolvedEmail, role: matchedRole },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', requireAdmin, (req, res) => {
  res.json({ ok: true, admin: { email: req.admin.email, role: req.admin.role } });
});

function resolveSiteOrigin(req, settings) {
  const configured = settings?.seo?.siteUrl?.trim().replace(/\/+$/, '');
  if (configured) return configured;
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.headers['x-forwarded-host'] || req.get('host') || 'ohiocodehunter.com';
  return `${proto}://${host}`;
}

function escapeXml(str) {
  return String(str).replace(/[<>&'"]/g, (ch) => {
    switch (ch) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case "'": return '&apos;';
      case '"': return '&quot;';
      default: return ch;
    }
  });
}

app.get(['/robots.txt', '/api/robots.txt'], async (req, res) => {
  let settings = null;
  try {
    await connectDB();
    settings = await SiteSettings.findOne({ key: 'default' });
  } catch {
    // use request origin fallback
  }
  const origin = resolveSiteOrigin(req, settings);
  res.type('text/plain; charset=utf-8');
  res.send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /admin/',
      'Disallow: /sub-admin',
      'Disallow: /sub-admin/',
      'Disallow: /api/',
      '',
      `Sitemap: ${origin}/sitemap.xml`,
    ].join('\n')
  );
});

app.use(withDB);

app.get(['/sitemap.xml', '/api/sitemap.xml'], async (req, res) => {
  try {
    const [settings, breakdowns] = await Promise.all([
      SiteSettings.findOne({ key: 'default' }),
      Breakdown.find({ status: 'published' }).sort({ order: 1, updatedAt: -1 }),
    ]);

    const origin = resolveSiteOrigin(req, settings);
    const today = new Date().toISOString().split('T')[0];

    const urls = [
      { loc: `${origin}/`, lastmod: today, changefreq: 'weekly', priority: '1.0' },
      { loc: `${origin}/dev-breakdowns`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
      { loc: `${origin}/portfolio-service`, lastmod: today, changefreq: 'weekly', priority: '0.9' },
      ...breakdowns.map((b) => ({
        loc: `${origin}/dev-breakdowns?issue=${encodeURIComponent(b.slug)}`,
        lastmod: (b.updatedAt || new Date()).toISOString().split('T')[0],
        changefreq: 'monthly',
        priority: '0.8',
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        (u) =>
          `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
      )
      .join('\n')}\n</urlset>`;

    res.set('Cache-Control', 'public, max-age=3600');
    res.type('application/xml; charset=utf-8');
    res.send(xml);
  } catch (err) {
    res.status(500).type('text/plain').send(`Sitemap error: ${err.message}`);
  }
});

app.get(['/llms.txt', '/api/llms.txt'], async (req, res) => {
  try {
    const [settings, svc, breakdowns, projects] = await Promise.all([
      SiteSettings.findOne({ key: 'default' }),
      PortfolioService.findOne({ key: 'default' }),
      Breakdown.find({ status: 'published' }).sort({ order: 1 }),
      PortfolioProject.find({ isVisible: true }).sort({ order: 1 }),
    ]);

    const origin = resolveSiteOrigin(req, settings);
    const currency = svc?.currencySymbol || '₹';
    const basePrice = svc?.basePrice ?? 7999;
    const devPrice = settings?.devMonthlyPrice ?? 499;

    const lines = [
      `# ${settings?.brandName || 'Karan OCH'} Studio`,
      '',
      `> ${settings?.seo?.defaultDescription || 'Dev Breakdowns & Custom Portfolio Website Studio by Karan OCH.'}`,
      '',
      '## Main Pages',
      `- Home: ${origin}/`,
      `- Dev Breakdowns (${currency}${devPrice}/month founding waitlist): ${origin}/dev-breakdowns`,
      `- Portfolio Service (from ${currency}${basePrice}/site): ${origin}/portfolio-service`,
      '',
      '## Published Dev Breakdowns',
      ...breakdowns.map(
        (b) =>
          `- ${b.issueNumber}: ${b.title} — ${b.summary} (${origin}/dev-breakdowns?issue=${encodeURIComponent(b.slug)})`
      ),
      '',
      '## Featured Portfolio Projects',
      ...projects.map((p) => `- ${p.title}: ${p.description}`),
      '',
      '## Direct Contact',
      `- Email: ${settings?.contactEmail || 'evercoderbykaran@gmail.com'}`,
      `- GitHub: ${settings?.githubUrl || 'https://github.com/ohiocodehunter'}`,
      `- LinkedIn: ${settings?.linkedinUrl || 'https://www.linkedin.com/in/ohiocodehunter'}`,
    ];

    res.set('Cache-Control', 'public, max-age=3600');
    res.type('text/plain; charset=utf-8');
    res.send(lines.join('\n'));
  } catch (err) {
    res.status(500).type('text/plain').send(err.message);
  }
});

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
      phone = '',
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

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPhone = String(phone).trim();

    if (!cleanName) {
      return res.status(400).json({
        error: 'Please enter your name to book your portfolio.',
      });
    }

    if (!cleanEmail && !cleanPhone) {
      return res.status(400).json({
        error: 'Please enter your email or WhatsApp/phone number so Karan can send your quote.',
      });
    }

    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      return res.status(400).json({
        error: 'Please enter a valid email address.',
      });
    }

    const enquiry = await PortfolioEnquiry.create({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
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
      message: 'Your portfolio booking has been saved. Karan will review and reply with a fixed quote.',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------- ADMIN ROUTES ----------------
const ALL_PERMISSIONS = {
  manageBreakdowns: true,
  managePortfolioService: true,
  manageProjects: true,
  viewLeads: true,
  manageLeads: true,
  manageSettings: true,
};

app.get('/api/admin/overview', requireAdmin, async (req, res) => {
  try {
    const isSuper = req.admin.role === 'superadmin';
    const permissions = isSuper
      ? ALL_PERMISSIONS
      : req.subAdminConfig?.permissions || {};

    const [
      breakdowns,
      portfolioService,
      projects,
      settings,
      waitlist,
      enquiries,
      subAdminConfig,
    ] = await Promise.all([
      permissions.manageBreakdowns
        ? Breakdown.find({}).sort({ isFeatured: -1, order: 1, createdAt: -1 })
        : Promise.resolve([]),
      permissions.managePortfolioService
        ? PortfolioService.findOne({ key: 'default' })
        : Promise.resolve(null),
      permissions.manageProjects
        ? PortfolioProject.find({}).sort({ order: 1, createdAt: 1 })
        : Promise.resolve([]),
      permissions.manageSettings
        ? SiteSettings.findOne({ key: 'default' })
        : Promise.resolve(null),
      permissions.viewLeads
        ? WaitlistEntry.find({}).sort({ createdAt: -1 })
        : Promise.resolve([]),
      permissions.viewLeads
        ? PortfolioEnquiry.find({}).sort({ createdAt: -1 })
        : Promise.resolve([]),
      isSuper ? getSubAdminConfig() : Promise.resolve(null),
    ]);

    res.json({
      role: req.admin.role,
      email: req.admin.email,
      permissions,
      subAdminConfig,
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

// Super Admin: manage Sub-Admin access & permissions
app.get('/api/admin/sub-admin', requireAdmin, requireSuperAdmin, async (_req, res) => {
  try {
    const config = await getSubAdminConfig();
    res.json(config);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/admin/sub-admin', requireAdmin, requireSuperAdmin, async (req, res) => {
  try {
    const { enabled = true, allowedEmail = '', permissions = {} } = req.body || {};
    const updated = await SubAdminConfig.findOneAndUpdate(
      { key: 'default' },
      {
        key: 'default',
        enabled: Boolean(enabled),
        allowedEmail: String(allowedEmail).trim().toLowerCase(),
        permissions: {
          manageBreakdowns: Boolean(permissions.manageBreakdowns),
          managePortfolioService: Boolean(permissions.managePortfolioService),
          manageProjects: Boolean(permissions.manageProjects),
          viewLeads: Boolean(permissions.viewLeads || permissions.manageLeads),
          manageLeads: Boolean(permissions.manageLeads),
          manageSettings: Boolean(permissions.manageSettings),
        },
      },
      { new: true, upsert: true, runValidators: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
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

app.post('/api/admin/breakdowns', requireAdmin, requirePermission('manageBreakdowns'), async (req, res) => {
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

app.put('/api/admin/breakdowns/:id', requireAdmin, requirePermission('manageBreakdowns'), async (req, res) => {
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

app.patch('/api/admin/breakdowns/:id/feature', requireAdmin, requirePermission('manageBreakdowns'), async (req, res) => {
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

app.delete('/api/admin/breakdowns/:id', requireAdmin, requirePermission('manageBreakdowns'), async (req, res) => {
  try {
    const deleted = await Breakdown.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Breakdown not found' });
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Portfolio Service Config
app.put('/api/admin/portfolio-service', requireAdmin, requirePermission('managePortfolioService'), async (req, res) => {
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
app.post('/api/admin/projects', requireAdmin, requirePermission('manageProjects'), async (req, res) => {
  try {
    const created = await PortfolioProject.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/admin/projects/:id', requireAdmin, requirePermission('manageProjects'), async (req, res) => {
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

app.delete('/api/admin/projects/:id', requireAdmin, requirePermission('manageProjects'), async (req, res) => {
  try {
    const deleted = await PortfolioProject.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Project not found' });
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Site Settings
app.put('/api/admin/settings', requireAdmin, requirePermission('manageSettings'), async (req, res) => {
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
app.patch('/api/admin/waitlist/:id', requireAdmin, requirePermission('manageLeads'), async (req, res) => {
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

app.delete('/api/admin/waitlist/:id', requireAdmin, requirePermission('manageLeads'), async (req, res) => {
  try {
    await WaitlistEntry.findByIdAndDelete(req.params.id);
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Portfolio Enquiries Management
app.patch('/api/admin/enquiries/:id', requireAdmin, requirePermission('manageLeads'), async (req, res) => {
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

app.delete('/api/admin/enquiries/:id', requireAdmin, requirePermission('manageLeads'), async (req, res) => {
  try {
    await PortfolioEnquiry.findByIdAndDelete(req.params.id);
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Reset / Reseed defaults (Super Admin only)
app.post('/api/admin/reseed', requireAdmin, requireSuperAdmin, async (_req, res) => {
  try {
    await ensureSeeded({ force: true });
    res.json({ ok: true, message: 'Database reseeded with default content.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default app;
