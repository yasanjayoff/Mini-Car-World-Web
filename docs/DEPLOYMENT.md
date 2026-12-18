# MINI CAR WORLD — Production & Operations Deployment Guide

This guide describes how to configure, build, and deploy **Mini Car World** in production using MongoDB Atlas, Cloudinary, SMTP, PayHere Sri Lanka, and Google AdSense.

---

## 1. Prerequisites

- **Node.js**: v20 LTS or v22 LTS
- **MongoDB**: MongoDB Atlas cluster (recommended) or managed MongoDB 7+
- **Cloudinary Account**: For admin product, real car, and blog image uploads
- **SMTP Provider**: SendGrid, Postmark, Amazon SES, or Mailgun for password-reset emails
- **PayHere Sri Lanka Account**: Sandbox credentials for staging, live Merchant ID & Merchant Secret for production

---

## 2. Environment Variables

### Server (`server/.env`)

Copy `server/.env.example` to `server/.env` and configure:

- `NODE_ENV=production`
- `PORT=5000`
- `MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/mini-car-world?retryWrites=true&w=majority`
- `USE_IN_MEMORY_DB=false` *(Must be `false` in production)*
- `CLIENT_ORIGIN=https://yourdomain.lk` *(comma-separated if supporting `www` + apex)*
- `SERVER_PUBLIC_URL=https://yourdomain.lk` *(or your API subdomain if separated)*
- `CLIENT_PUBLIC_URL=https://yourdomain.lk`
- `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`: 32+ random high-entropy characters each
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`: Server-only bootstrap credentials used by `npm run seed:admin`. Set a strong `ADMIN_PASSWORD` in `server/.env`; leave it blank in example files.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
- `PAYHERE_MODE=live` *(or `sandbox` for staging)*
- `PAYHERE_MERCHANT_ID` & `PAYHERE_MERCHANT_SECRET`

### Client (`client/.env`)

Copy `client/.env.example` to `client/.env` before building:

- `VITE_API_BASE_URL=/api` *(if served from the same origin; or `https://api.yourdomain.lk/api` with `CLIENT_ORIGIN` matching)*
- `VITE_SITE_URL=https://yourdomain.lk`
- `VITE_PAYHERE_CHECKOUT_URL=https://www.payhere.lk/pay/checkout` *(or `https://sandbox.payhere.lk/pay/checkout` for staging)*

---

## 3. Build & Same-Origin Deployment Steps

When deployed together behind a reverse proxy (Nginx / Render / Fly.io / VPS), the Express server automatically serves `client/dist/` static files and injects route-specific `<title>`, `<meta>`, canonical links, Open Graph tags, and JSON-LD (`Product`, `Car`, `Article`) for bots and first-byte HTML requests when `NODE_ENV=production`.

```bash
# 1. Install dependencies & build frontend bundle
cd client
npm ci
npm run build
cd ..

# 2. Install backend dependencies & compile TypeScript
cd server
npm ci
npm run build

# 3. Seed baseline storefront catalog, real cars, articles, FAQs & ad slots (idempotent)
npm run seed

# 4. Create/update the initial administrator account
npm run seed:admin

# 5. Start the production API + static/SEO server
npm start
```

> **Important Security Note**: Never expose or commit `.env` files. Admin initialization hashes the password and does not overwrite existing account credentials or roles; use a separate secure password-update process when rotating it.

---

## 4. Database Indexing & Seeding Notes

- `seedDatabase` (`npm run seed`) is idempotent (upserts by `slug` / singleton keys) and populates only source-verified `RealCar` records (setting missing values to `null`). See [`SEED_DATA_REPORT.md`](./SEED_DATA_REPORT.md) for cited sources and deliberate gaps.
- Before first production traffic, inspect MongoDB Atlas indexes or allow Mongoose startup auto-indexing once on deployment.

---

## 5. PayHere Sri Lanka Transition (Sandbox → Live)

1. Verify your sandbox flow end-to-end with `PAYHERE_MODE=sandbox` and test cards.
2. In your PayHere Merchant Portal, whitelist your production domain (`https://yourdomain.lk`) and confirm the server webhook endpoint `POST https://yourdomain.lk/api/payments/payhere/notify` is publicly reachable over HTTPS without Cloudflare/bot blocks rejecting server-to-server `application/x-www-form-urlencoded` POSTs.
3. Switch `PAYHERE_MODE=live`, update `PAYHERE_MERCHANT_ID` and `PAYHERE_MERCHANT_SECRET` on the server, and update `VITE_PAYHERE_CHECKOUT_URL=https://www.payhere.lk/pay/checkout` before running `client` build.
4. Signature verification is computed strictly server-side using MD5(`merchant_id + order_id + payhere_amount + payhere_currency + status_code + strtoupper(md5(merchant_secret))`) along with exact LKR total and currency checks.

---

## 6. Google AdSense & Legal Readiness Checklist

- Do **not** deploy empty or placeholder pages to Google AdSense review; ensure Privacy Policy, Cookie Policy, Terms & Conditions, Shipping & Returns, About, and Contact pages have finalised legal copy reviewed by qualified counsel (the pre-built pages carry a visible **Draft — Subject to Legal Review** notice).
- Once approved, enter your `ca-pub-...` Publisher ID under **Admin → Content & Settings**, and enter slot `adUnitId` values plus toggle enabled slots under **Admin → Advertising**.
- The frontend `AdSlotWrapper` automatically suppresses ads on `/login`, `/register`, `/forgot-password`, `/reset-password/*`, `/cart`, `/checkout`, `/order-confirmation/*`, `/account/*`, and `/admin/*`, and waits for explicit user cookie consent (`Accept All`) before loading `adsbygoogle.js`.
