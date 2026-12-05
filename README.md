# Haya Ladies Spa — Next.js System

100% ladies-only spa (Islamabad/Rawalpindi): public website, real online booking
engine, memberships with a credit ledger, customer CRM, and a role-based admin
panel. Built phase by phase from the mega build prompt in
`~/workspace/spa-project/` (this repo currently contains **Phase 1**).

## Phase 1 scope (this build)

- Foundation: Next.js (App Router) + TypeScript + Tailwind, brand tokens
  (emerald `#0E5941`, blush `#F6E3E0`, gold `#C6A15B`), Cormorant Garamond +
  Plus Jakarta Sans.
- Prisma schema for the **full** data model (services, durations, therapists,
  schedules/leave, rooms, closures, customers, bookings, booking history,
  payments, membership plans/memberships, credit ledger, packages, gallery,
  testimonials, leads, FAQs, content blocks, settings, business hours, users,
  audit log, booking counter).
- Seed: full service catalogue with launch prices, Silver/Gold/Royal plans,
  business hours, 3 sample rooms, 3 clearly-marked sample therapists, FAQs,
  and the first Admin created from `ADMIN_EMAIL` / `ADMIN_PASSWORD` env vars
  (never hardcoded; seed refuses weak passwords and never resets an existing
  admin's password).
- Public pages: Home, Services & Prices, Memberships, Our Promise/About,
  Contact (with lead form), Booking Status (Booking ID + mobile), and the
  5-step Booking flow (Service → Therapist → Date & Time → Details → Done).
- Booking core: server-side availability engine (opening hours, therapist
  schedules + leave, closures, room capacity, 10-minute buffer, booking
  window), booking creation inside a transaction that re-checks the slot,
  Booking IDs `HYA-YYYY-XXXXXX` from a transactional counter, status history,
  idempotency keys.
- Admin: login (bcrypt, httpOnly signed session cookie, login rate limiting),
  role-aware shell (Admin + Receptionist), dashboard, bookings list with
  status transitions + payment recording, day calendar, services list.
  Customers list is basic; Memberships / Reports / Settings screens are
  clearly-marked stubs for later phases.

## Run locally

```bash
cp .env.example .env        # set SESSION_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run db:setup            # prisma generate + db push + seed (SQLite dev.db)
npm run dev                 # http://localhost:3000
```

Admin panel: http://localhost:3000/admin — sign in with the env-seeded admin.

## Database

Local dev uses **SQLite** (`DATABASE_URL="file:./dev.db"`) so the system runs
with zero external accounts. For production PostgreSQL: change the Prisma
datasource `provider` to `"postgresql"` and set a Postgres `DATABASE_URL`
(all models use portable types; status/role fields are app-validated strings).

## Placeholders the owner must replace before launch

Address/area, WhatsApp number, phone, map link, Facebook URL, Instagram handle
confirmation, real opening hours (seed uses 10:00–20:00, Friday closed),
package prices (Bridal Glow / Mother & Daughter), Hands & Feet durations,
sample therapist profiles/photos, domain confirmation (hayaspa.pk),
Meta Pixel / GA4 IDs. All of these live in the DB `Setting` table / admin
Settings — never hardcoded in components. Defaults are centralised in
`lib/site-config.ts`.

## Deployment (later phase)

Target: **Cloudflare Pages** for the app with a managed PostgreSQL database.
Set `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` in the
hosting environment, run migrations + seed once, attach the confirmed domain,
and replace the placeholders above in admin Settings.

## Still needed (external accounts/services — not created yet)

Managed PostgreSQL hosting, Cloudflare account/Pages project, domain
registration (PKNIC/registrar), WhatsApp Business number, optional payment
gateway merchant account, optional SMTP/SMS providers, image storage bucket
(S3-compatible) for admin uploads.
