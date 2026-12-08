# MINI CAR WORLD — REST API Documentation

All API routes are mounted under `/api` (except `/sitemap.xml` and `/robots.txt` served at the root).

## Response Envelope

Every JSON response uses a consistent structure:

```json
{
  "success": true,
  "data": {},
  "message": "Human-readable status",
  "errors": []
}
```

Paginated endpoints also include a `meta` object (`page`, `limit`, `totalItems`, `totalPages`, `hasNextPage`, `hasPrevPage`).

## Authentication, Sessions & CSRF Protection

- **Session Cookies**: HttpOnly `mcw_access` (short-lived JWT) and `mcw_refresh` (rotating refresh JWT).
- **CSRF Double-Submit Cookie**: `GET /api/auth/csrf` sets a non-HttpOnly `mcw_csrf` cookie and returns `{ csrfToken }`. All mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`) when using cookies or authenticated routes must send matching `X-CSRF-Token` header, except external gateway callbacks (`/api/payments/payhere/notify`) and password reset flows where excluded by `csrfProtection`.
- **Silent SPA Session Probe**: `GET /api/auth/session` returns `200 OK` with `{ user: null }` for guests so browsers do not log 401 console noise on public pages, while `GET /api/auth/me` strictly returns `401` if unauthenticated.
- **Rate Limiting**: Strict `express-rate-limit` windows apply to auth endpoints (`/api/auth/*`) and public form submissions (`/api/newsletter`, `/api/contact`).

---

## 1. Health & SEO Endpoints

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Service health, Node environment, and MongoDB connection state |
| `GET` | `/robots.txt` | Public | Dynamic crawler directives and sitemap link |
| `GET` | `/sitemap.xml` | Public | Dynamic XML sitemap including active products, manufacturers, real cars, and published articles |

---

## 2. Public Catalog, Encyclopedia & Content Endpoints

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Public | Server-side search, filter (`q`, `category`, `brand`, `manufacturer`, `scale`, `condition`, `inStock`, `featured`, `minPrice`, `maxPrice`), sort (`newest`, `price_asc`, `price_desc`, `popular`, `rating`), and pagination (`page`, `limit`) |
| `GET` | `/api/products/:slug` | Public | Product detail, approved reviews, and related miniature cars |
| `GET` | `/api/categories` | Public | Active die-cast product categories |
| `GET` | `/api/brands` | Public | Die-cast model manufacturers (e.g. AUTOart, Kyosho, Minichamps) |
| `GET` | `/api/manufacturers` | Public | Real automotive manufacturers (BMW, Porsche, Nissan, etc.) |
| `GET` | `/api/cars` | Public | Search/filter generation-specific real vehicles (`q`, `manufacturer`, `category`, `year`, `featured`, `page`, `limit`) |
| `GET` | `/api/cars/compare` | Public | Compare 2–3 real cars (`?cars=slug1,slug2,slug3`) |
| `GET` | `/api/cars/by-manufacturer/:manufacturer/:model` | Public | Lookup real car by manufacturer slug + generation/model slug, plus sibling generations, similar vehicles, and related articles |
| `GET` | `/api/cars/:slug` | Public | Direct real car lookup by generation slug |
| `GET` | `/api/articles` | Public | Published blog/editorial articles (`page`, `limit`, `q`, `category`) |
| `GET` | `/api/articles/:slug` | Public | Published article detail with sanitized HTML |
| `GET` | `/api/faqs` | Public | Active FAQs |
| `GET` | `/api/ads` | Public | Ad placement slot definitions (`slotKey`, `enabled`, `adUnitId`, `minHeightPx`) |
| `GET` | `/api/reviews/featured` | Public | Approved customer reviews for homepage display |
| `GET` | `/api/settings/public` | Public | Storefront contact info, enabled payment methods, delivery fee rules, AdSense publisher ID, and homepage content |
| `POST` | `/api/newsletter` | Public (rate-limited) | Subscribe email to newsletter |
| `POST` | `/api/contact` | Public (rate-limited) | Submit customer support/contact enquiry |

---

## 3. Authentication & Customer Account Endpoints

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/auth/csrf` | Public | Issue CSRF cookie & token |
| `GET` | `/api/auth/session` | Public | Returns authenticated user object or `null` |
| `POST` | `/api/auth/register` | Public (rate-limited) | Register customer account (always forces `customer` role) |
| `POST` | `/api/auth/login` | Public (rate-limited) | Authenticate email + password, set cookies |
| `POST` | `/api/auth/refresh` | Cookie | Rotate refresh token and issue new access cookie |
| `POST` | `/api/auth/logout` | Cookie + CSRF | Invalidate session & clear auth cookies |
| `POST` | `/api/auth/forgot-password` | Public (rate-limited) | Always returns non-enumerating generic response; sends reset token if active user exists |
| `POST` | `/api/auth/reset-password/:token` | Public (rate-limited) | Verify SHA-256 token hash & expiry and update password |
| `GET` | `/api/auth/me` | `requireAuth` | Return current customer/admin profile (`401` if guest) |
| `PUT` | `/api/account/profile` | `requireAuth` + CSRF | Update name & phone |
| `PUT` | `/api/account/password` | `requireAuth` + CSRF | Verify current password and update password |
| `GET` | `/api/account/addresses` | `requireAuth` | List saved customer delivery addresses |
| `POST` | `/api/account/addresses` | `requireAuth` + CSRF | Add Sri Lankan shipping address |
| `DELETE` | `/api/account/addresses/:id` | `requireAuth` + CSRF | Delete own address |

---

## 4. E-Commerce, Orders, PayHere & Verified Reviews

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/cart/quote` | Public | Server-computed LKR cart prices, discounts, and delivery fees for guest items |
| `GET` | `/api/cart` | `requireAuth` | Get server-backed cart for logged-in user |
| `POST` | `/api/cart/items` | `requireAuth` + CSRF | Add miniature product to cart (stock validated) |
| `PUT` | `/api/cart/items/:productId` | `requireAuth` + CSRF | Update item quantity (stock validated) |
| `DELETE` | `/api/cart/items/:productId` | `requireAuth` + CSRF | Remove cart item |
| `POST` | `/api/cart/merge` | `requireAuth` + CSRF | Merge guest cart into user cart on login (stock-capped) |
| `GET` | `/api/wishlist` | `requireAuth` | Fetch customer wishlist |
| `POST` | `/api/wishlist` | `requireAuth` + CSRF | Add product to wishlist |
| `DELETE` | `/api/wishlist/:productId` | `requireAuth` + CSRF | Remove product from wishlist |
| `POST` | `/api/orders` | `requireAuth` + CSRF | Create order (`Idempotency-Key` supported), compute server totals, atomically decrement stock, generate PayHere signed form fields when `paymentMethod === 'payhere'` |
| `GET` | `/api/orders/my-orders` | `requireAuth` | List customer's own orders (`customer: req.user.id`) |
| `GET` | `/api/orders/:id` | `requireAuth` | Fetch single customer order (`customer: req.user.id` ownership enforced) |
| `POST` | `/api/payments/payhere/notify` | Gateway Webhook | Verifies PayHere MD5 signature (`merchant_id + order_id + payhere_amount + payhere_currency + status_code + md5(secret)`), LKR amount & currency, updates payment status, and atomically restores stock once (`stockRestored`) on failed/cancelled callbacks |
| `POST` | `/api/products/:slug/reviews` | `requireAuth` + CSRF | Submit review (enforces verified non-cancelled purchase of that product; moderated before homepage display) |

---

## 5. Admin Dashboard Endpoints (`requireAuth` + `requireAdmin`)

All `/api/admin/*` endpoints require an active user with `role === 'admin'`, plus CSRF protection on mutations. Key administrative mutations write entries to `AuditLog`.

| Area | Endpoints |
| :--- | :--- |
| **Overview & Audit** | `GET /api/admin/ping`, `GET /api/admin/dashboard?days=14`, `GET /api/admin/audit-logs` |
| **Products** | `GET /api/admin/products`, `POST /api/admin/products`, `PUT /api/admin/products/:id`, `DELETE /api/admin/products/:id` |
| **Categories & Brands** | `GET/POST /api/admin/categories`, `PUT/DELETE /api/admin/categories/:id`, `GET/POST /api/admin/brands`, `PUT/DELETE /api/admin/brands/:id` |
| **Real Cars & Manufacturers** | `GET/POST /api/admin/manufacturers`, `PUT/DELETE /api/admin/manufacturers/:id`, `GET/POST /api/admin/cars`, `PUT/DELETE /api/admin/cars/:id` |
| **Orders & Customers** | `GET /api/admin/orders`, `PUT /api/admin/orders/:id` (single atomic stock restore on cancellation), `GET /api/admin/customers`, `PUT /api/admin/customers/:id/status` |
| **Editorial, FAQs, Reviews, Ads, Messages** | `GET /api/admin/article-categories`, `GET/POST/PUT/DELETE /api/admin/articles`, `GET/PUT /api/admin/reviews`, `GET/POST/PUT/DELETE /api/admin/faqs`, `GET/PUT /api/admin/ads`, `GET/PUT /api/admin/messages`, `GET /api/admin/subscribers` |
| **Site Settings** | `GET /api/admin/settings`, `PUT /api/admin/settings` |
| **Media Upload** | `POST /api/admin/upload` (`multipart/form-data` field `images`, max 6 files, 5 MB each, MIME/magic-byte check -> Cloudinary) |
