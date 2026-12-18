# MINI CAR WORLD

A full-stack MERN + TypeScript web application combining:

1. **Collectible Miniature (Die-Cast) Car Store**: LKR pricing, server-side search/filters/sorting/pagination, URL-synced catalog state, guest-to-authenticated cart merge, verified-purchaser reviews, and COD / Bank Transfer / PayHere Sri Lanka checkout.
2. **Real Full-Size Automobile Encyclopedia & Comparison Platform**: Generation-specific vehicle specifications across 8 iconic manufacturers, strict source-citation enforcement (`sources[]` + `lastUpdated`, `null` rendered as `"Not available"` with zero fabricated data), and a 2–3 vehicle side-by-side comparison matrix.
3. **Admin Control Center, Monetisation & SEO**: Role-protected 13-view Admin Dashboard (analytics, catalog/car/article/FAQ/ad CRUD, Cloudinary uploads, order management, audit log), cookie-consent-gated Google AdSense (`AdSpace`), legal pages, dynamic `sitemap.xml` / `robots.txt`, JSON-LD (`Product`, `Car`, `Article`, `BreadcrumbList`), and server-injected HTML meta tags.

---

## Tech Stack

- **Frontend (`client/`)**: React 18, Vite, TypeScript (strict), Tailwind CSS, React Router DOM, TanStack Query, Axios, React Hook Form + Zod, `react-helmet-async`, Lucide React, Vitest + React Testing Library.
- **Backend (`server/`)**: Node.js, Express, TypeScript (strict), MongoDB + Mongoose, JWT cookies + refresh rotation, double-submit CSRF (`mcw_csrf` / `X-CSRF-Token`), `bcrypt`, Zod validation, Helmet, CORS, rate limiting, Mongo sanitize, Multer + Cloudinary, Nodemailer, Vitest + Supertest + `mongodb-memory-server`.

---

## Folder Structure

```text
Mini Car World Web/
├── client/                  # React + Vite + TS frontend
│   ├── public/              # Favicon & placeholder/showcase images
│   ├── src/
│   │   ├── assets/          # Brand logo emblem, hero banner, showcase images
│   │   ├── components/      # Documented reusable design-system library + CookieConsentBanner
│   │   ├── contexts/        # Auth, Cart, CookieConsent, Toast providers
│   │   ├── hooks/           # useAuth, useCart, useCookieConsent, useDebounce, useRecentlyViewed, useToast
│   │   ├── layouts/         # PublicLayout, AccountLayout, AdminLayout
│   │   ├── pages/           # Public, Shop, Real Cars, Compare, Legal, Auth, Account & Admin pages
│   │   ├── routes/          # Code-split AppRouter + RouteGuards
│   │   ├── services/        # Axios API client & domain API wrappers
│   │   ├── tests/           # Vitest + React Testing Library suites
│   │   ├── types/           # Domain & UI TypeScript contracts
│   │   └── utils/           # AdSense loader, SEO/JSON-LD builders, formatters, classnames
│   ├── .env.example
│   └── package.json
├── server/                  # Express + Mongoose + TS REST API
│   ├── src/
│   │   ├── config/          # Env Zod schema & MongoDB connection (Atlas/local + optional in-memory dev)
│   │   ├── controllers/     # Public, Auth/Account, Commerce, Admin controllers
│   │   ├── middleware/      # Auth/RBAC/CSRF, errorHandler, sanitize, seoHtml, upload, validate
│   │   ├── models/          # All 20 Mongoose models
│   │   ├── routes/          # public, auth, account, commerce, admin, seo routers
│   │   ├── seeds/           # Idempotent seeder & admin CLI bootstrap
│   │   ├── services/        # Cloudinary, Email (SMTP/dev log), PayHere MD5 verification
│   │   ├── tests/           # Vitest + Supertest + mongodb-memory-server integration suites
│   │   ├── utils/           # ApiError, ApiResponse, authTokens, htmlSanitizer, orderRef, pagination, slugify
│   │   └── validators/      # Zod request schemas
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── API.md               # REST endpoint & security reference
│   ├── ASSUMPTIONS.md       # Architectural & WCAG AA contrast decisions
│   ├── DEPLOYMENT.md        # Production setup, PayHere & AdSense checklist
│   └── SEED_DATA_REPORT.md  # Verified real-car sources & intentional null gaps
└── README.md
```

---

## Local Development Setup

### 1. Configure Environment Files

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

- If you have local MongoDB or MongoDB Atlas, set `MONGODB_URI` and keep `USE_IN_MEMORY_DB=false`.
- If MongoDB is not installed locally, set `USE_IN_MEMORY_DB=true` in `server/.env` during `NODE_ENV=development` to automatically boot an in-memory MongoDB instance pre-seeded with catalog products, verified real cars, articles, and FAQs. An admin is initialized only when `ADMIN_PASSWORD` is configured.

### 2. Install Dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 3. Seed Database & Admin (when using persistent MongoDB / Atlas)

```bash
cd server
npm run seed
npm run seed:admin
```

Set `ADMIN_EMAIL=yasandew15@gmail.com` and choose a strong `ADMIN_PASSWORD` in the ignored `server/.env` before running `npm run seed:admin`. Admin initialization is idempotent and preserves any existing account at that email; it does not reset passwords or promote an existing customer.

### 4. Run Backend & Frontend Concurrently

Terminal 1 (API on `http://localhost:5000`):

```bash
cd server
npm run dev
```

Terminal 2 (Vite SPA on `http://localhost:5173`, proxying `/api`, `/sitemap.xml`, `/robots.txt`):

```bash
cd client
npm run dev
```

---

## Quality Checks & Tests

```bash
# Client checks
cd client
npm run format:check
npm run typecheck
npm run lint
npm test
npm run build

# Server checks
cd ../server
npm run format:check
npm run typecheck
npm run lint
npm test
npm run build
```

---

## Key Architecture & Security Notes

- **API Documentation**: See [`docs/API.md`](docs/API.md).
- **Real-Car Factual Integrity**: Never invents specifications; missing data is saved as `null` and displayed as `"Not available"`. See [`docs/SEED_DATA_REPORT.md`](docs/SEED_DATA_REPORT.md).
- **Assumptions & WCAG AA Palette**: See [`docs/ASSUMPTIONS.md`](docs/ASSUMPTIONS.md).
- **Production Deployment**: See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).
- **Legal Notice**: `/privacy-policy`, `/cookie-policy`, `/terms`, and `/shipping-returns` contain pre-launch draft templates clearly marked **Draft — Subject to Legal Review** and must be reviewed by counsel before commercial launch.
