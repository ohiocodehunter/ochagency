# Karan OCH — Dev Breakdowns & Portfolio Service (MERN + Netlify)

Full-stack MERN web application converted from `Dev Breakdowns and Portfolio Service.html`, powered by:

- **Frontend:** React 19, Vite, Tailwind CSS v4, Framer Motion (micro-animations), Radix UI (`@radix-ui/react-tabs`, `@radix-ui/react-accordion`, `@radix-ui/react-dialog`), Lucide Icons, and Sonner Toasts.
- **Backend:** Node.js + Express (`server/app.js`) wrapped for Netlify Functions (`netlify/functions/api.js` via `serverless-http`).
- **Database:** MongoDB + Mongoose (`Breakdown`, `PortfolioService`, `PortfolioProject`, `SiteSettings`, `WaitlistEntry`, `PortfolioEnquiry`).
- **Admin Panel (`/admin`):** JWT-protected dashboard to create, edit, feature, and delete Dev Breakdowns, edit Portfolio Service pricing/estimator options/FAQs/projects, manage Waitlist signups & Portfolio Brief enquiries, and update Site Settings.

## Local Setup

1. Copy `.env.example` to `.env` and fill in your MongoDB connection string and admin login:
   ```bash
   cp .env.example .env
   ```
2. Install packages (already done if cloned with `node_modules`):
   ```bash
   npm install
   ```
3. Run both the Express API and Vite frontend together:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - API: `http://localhost:5050/api/health`
   - Admin Panel: `http://localhost:5173/admin`

On first API request, MongoDB is automatically seeded with Issue #001 (Ninad Naik), the 6 planned breakdowns, Portfolio Service config, 4 showcase projects (`pulseFitX`, `KenOS`, `XORA`, `Cara`), and Site Settings. You can also run `npm run seed` manually.

## Deploy to Netlify

1. Push this project to GitHub (or deploy directly via Netlify CLI).
2. In **Netlify → Site configuration → Environment variables**, add:
   - `MONGODB_URI` — your MongoDB Atlas connection string
   - `ADMIN_EMAIL` — your admin login email
   - `ADMIN_PASSWORD` — your strong admin password
   - `JWT_SECRET` — a long random secret string
3. Netlify reads `netlify.toml` automatically:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Functions directory: `netlify/functions`
   - `/api/*` redirects to `/.netlify/functions/api/:splat`
   - `/*` falls back to `/index.html` for React Router.
