# Architectural & Specification Assumptions — MINI CAR WORLD

This document records sensible engineering assumptions made where details were open to interpretation, in accordance with Section 0.7 of the specification.

## 1. Repository Root Structure
- The opened workspace directory (`Mini Car World Web`) serves directly as the repository root containing `client/`, `server/`, `docs/`, `README.md`, and `.gitignore`, rather than nesting an extra `mini-car-world/` subfolder inside it.

## 2. Development Database Fallback
- Local `mongod` and Docker were not pre-installed on the development workstation.
- `server` always reads `MONGODB_URI` for production and standard local MongoDB usage.
- When `USE_IN_MEMORY_DB=true` is set in `server/.env` during `NODE_ENV=development` or `test`, the server boots an in-memory `mongodb-memory-server` instance (and runs idempotent dev seeding when configured) so full-stack verification works out of the box before a MongoDB Atlas URI is configured.

## 3. WCAG AA Colour Contrast Adjustments
The brand palette uses:
- Pastel Pink: `#E8A0C5`
- Soft Cyan: `#A9DDEA`
- Light Pink: `#F8E6EF`
- Neon Pink: `#E94D9B`
- Dark Charcoal: `#15151A`
- Light Grey: `#F4F5F7`
- White: `#FFFFFF`

Contrast notes against WCAG 2.1 AA (4.5:1 normal text, 3:1 large text/UI):
- Pure `#FFFFFF` text on `#E94D9B` yields ~3.55:1 (passes large/bold >=18.67px text, fails normal body text). Therefore:
  - Primary CTA buttons using `#E94D9B` use `#15151A` (Dark Charcoal) text (~5.2:1 contrast), OR high-emphasis dark-accent buttons use `--mcw-neon-pink-strong: #C42978` with `#FFFFFF` text (~5.1:1).
  - Accent text links on `#FFFFFF` or `#F4F5F7` surfaces use `--mcw-neon-pink-text: #B8236E` (~6.1:1 contrast on white).
  - Pastel Pink (`#E8A0C5`), Soft Cyan (`#A9DDEA`), and Light Pink (`#F8E6EF`) surfaces always pair with `#15151A` Dark Charcoal text (>9:1 contrast).

## 4. Currency & Delivery Rules
- All miniature car prices, discounts, delivery fees, and order totals are stored and displayed in **LKR** (`Rs.` / `LKR`).
- Default delivery rules (configurable in Admin -> Site Settings): flat LKR 450 delivery fee, waived automatically on orders >= LKR 15,000.

## 5. Order Cancellation & Stock Restoration Rule
- Product stock is decremented atomically at order creation (`Pending` / `Unpaid`).
- If an order is cancelled by an Admin or a PayHere payment notification reports failure/cancellation (`status_code` `-1`, `-2`, `-3`), product stock is restored once using an atomic `stockRestored` guard on the Order document to prevent double restoration.

## 6. Real Cars Generation-Specific Policy
- Specifications differ significantly across generations, trims, and markets. Every `RealCar` document represents a **specific generation** (e.g., `BMW M5 (F90, 2017–2023)` or `BMW M3 (E30, 1986–1991)`) with canonical URLs `/real-cars/:manufacturer/:model` (using the generation-specific slug such as `/real-cars/bmw/m5-f90`, while also supporting model-level lookup/aliasing when unambiguous).
- Any specification that cannot be verified from a cited source is stored as `null` and rendered as `"Not available"`.
