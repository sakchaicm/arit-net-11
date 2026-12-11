# ARIT NET 11 — Foundation & Registration Implementation Plan (P0 + P1)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a deployable Next.js app where a visitor can register, confirm by email, sign in by magic link, and see a signed QR pass, and an organizer can list/export attendees and see the registration funnel.

**Architecture:** One Next.js App Router app (pages + Route Handlers) on MySQL 8 via Drizzle ORM, behind NGINX, all in Docker Compose. Domain logic lives in plain TypeScript service modules under `src/server/*` that take a `db` handle, so it is tested with Vitest against a real MySQL test database; route handlers and pages stay thin.

**Tech Stack:** Next.js (latest stable, App Router) · React · TypeScript strict · Tailwind CSS v4 · Drizzle ORM + `mysql2` · Zod · Nodemailer · `qrcode` · Vitest + Testing Library · Playwright (one e2e) · Docker Compose · NGINX.

**Spec:** `docs/superpowers/specs/2026-12-11-arit-net-11-platform-design.md` (this plan covers §4.1, §4.2, §4.3 FR-QR-01/02/04, §4.6 FR-ADM-01/06, §5.1 funnel + per-university, §7, §8 tables needed here, §12 P0–P1). P2 (check-in, booths, sponsor) and P3 (lucky draw, reports) get their own plans.

## Global Constraints

- Node ≥ 24, npm; TypeScript `strict: true`.
- Styling only through `src/styles/tokens.css` utilities and `src/config/brand.ts`; no new hex colours in components. Charts use `chartColors` / `chartSequential` only; the 9 universities are one colour `#23428F` sorted by count (DD-004).
- Fonts via `src/config/fonts.ts`; `<html lang="th">`. Thai body line-height per DD-009.
- `.theme-dark` only on Hero, Footer, QR Pass header (DD-007). No decorative pattern in admin (DD-011).
- Logo: render `logoAssets` placeholders only (src is `null` → show a labelled placeholder box); never draw/trace the logo (DD-010).
- Copy is Thai; keep technical English terms.
- All emails normalised as `trim().toLowerCase()` before storage and lookup.
- Secrets from env only: `DATABASE_URL`, `PASS_TOKEN_SECRET` (≥ 32 bytes), `SESSION_SECRET`, `SMTP_URL`, `APP_URL`.
- Pass code format: `AN11-` + 4 chars from `23456789ABCDEFGHJKLMNPQRSTUVWXYZ` (no 0/O/1/I).
- QR payload format: `v1.<attendeeId>.<tokenId>.<base64url HMAC-SHA256>`; verification uses `crypto.timingSafeEqual`.
- Magic link / OTP lifetime 15 minutes, single use.
- Session cookie: `httpOnly`, `secure` in production, `sameSite=lax`, 14-day expiry, stored hashed in DB.
- PDPA: consent `event_ops` required, `sponsor_share` optional; record `version` (`"2026-12-v1"`) and timestamp.

## Deferred from this plan (spec items with no task here)

- FR-REG-07 CSV bulk import + invite, FR-ADM-02 session/agenda editing UI, FR-ADM-03 sponsor/booth admin, FR-ADM-04 staff account UI (bootstrap script only here), FR-ADM-05 group email, FR-QR-03 save-as-image/PDF/Wallet, FR-PUB-05 announcements editor → **P1.5 / P2 plan**. Agenda, sponsors and announcements are seeded via `seed.ts` until then.

## Review Focus

1. **Same person registers twice** (double-click submit, or `Somchai@Mail.com ` vs `somchai@mail.com`) → one attendee, second request returns the existing registration state, no duplicate email sent twice within 60 s. Test in Task 5.
2. **Last seat race:** two registrations arrive together when 1 seat remains → exactly one `pending/confirmed`, the other `waitlist`. Test in Task 5.
3. **Magic link reused or expired** → second use and post-15-minute use both rejected with a Thai message and a "send a new link" action. Test in Task 4.
4. **Revoked or tampered QR** (reissued pass, edited attendeeId, wrong secret) → `verifyPassToken` returns `{ ok: false, reason }`, never throws. Test in Task 3.
5. **Long Thai names with stacked vowels/tone marks** (e.g. `ณัฏฐ์ฐิตา ศรีสุวรรณ์ปัญญาวงศ์`) → stored intact (utf8mb4) and pass card wraps without clipping. Tests in Task 2 (round-trip) and Task 7 (render).

---

## File Structure

```
docker-compose.yml            app, mysql, mysql-test (port 3307), nginx
Dockerfile                    multi-stage Next.js standalone build
deploy/nginx.conf
.env.example
drizzle.config.ts
vitest.config.ts · vitest.setup.ts
playwright.config.ts
src/app/
  layout.tsx · globals.css
  (public)/page.tsx · (public)/agenda/page.tsx · (public)/sponsors/page.tsx · (public)/travel/page.tsx
  (public)/register/page.tsx · (public)/register/RegisterForm.tsx
  (public)/signin/page.tsx · auth/verify/route.ts
  (attendee)/me/page.tsx · (attendee)/me/pass/page.tsx
  (admin)/admin/page.tsx · (admin)/admin/attendees/page.tsx
  api/register/route.ts · api/auth/link/route.ts · api/me/route.ts · api/me/pass/route.ts
  api/admin/attendees/route.ts · api/admin/attendees/export/route.ts · api/admin/analytics/overview/route.ts
src/components/               Button, Field, Card, StatTile, LogoPlaceholder, PassCard, BarList
src/server/
  db/client.ts · db/schema.ts · db/seed.ts
  pass/token.ts · pass/code.ts
  auth/session.ts · auth/magic-link.ts · auth/rbac.ts
  mail/mailer.ts · mail/templates.ts
  registration/schema.ts · registration/service.ts
  attendees/profile.ts · attendees/admin.ts
  analytics/overview.ts
  audit/log.ts
  settings/service.ts
tests/ (mirrors src/server; tests/helpers/db.ts resets the test DB)
e2e/register.spec.ts
```

---

### Task 1: Scaffold app with design tokens

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/(public)/page.tsx`, `src/components/LogoPlaceholder.tsx`, `vitest.config.ts`, `vitest.setup.ts`
- Test: `tests/app/home.test.tsx`

**Interfaces:**
- Produces: `@/*` path alias → `src/*`; `npm test` (Vitest, jsdom for `*.test.tsx`, node for `*.test.ts`); `<LogoPlaceholder variant="on-light" | "on-dark" />`.

- [ ] **Step 1:** Run `npx create-next-app@latest . --ts --tailwind --app --src-dir --import-alias "@/*" --eslint --use-npm` (answer "no" to Turbopack prompts only if build fails). Keep existing `src/config/*` and `src/styles/tokens.css` untouched.
- [ ] **Step 2:** `globals.css` = `@import "tailwindcss"; @import "../styles/tokens.css";`. `layout.tsx` applies `fontVariables` from `@/config/fonts` and `lang="th"`. Run `npm run build`. Expected: build succeeds (this is the first compile of `fonts.ts`; fix weights/subsets if next/font rejects them and note it in `DESIGN-DECISION-LOG.md`).
- [ ] **Step 3: Write the failing test** `tests/app/home.test.tsx`: render `Home`; assert heading text contains `ARIT NET 11`; assert a link with name `ลงทะเบียน` has `href="/register"`; assert an element with `role="img"` and accessible name `ARIT NET 11 — 9 Rajamangala University` exists (the placeholder).
- [ ] **Step 4:** Install `vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom`, add `"test": "vitest run"`. Run `npm test`. Expected: FAIL (default page).
- [ ] **Step 5:** Implement Hero in `(public)/page.tsx` inside `.theme-dark` with `LogoPlaceholder variant="on-dark"` (dashed box, `role="img"`, `aria-label` from `logoAssets[1].alt`, visible caption "โลโก้รอไฟล์ทางการ"). Run `npm test`. Expected: PASS.
- [ ] **Step 6: Commit** `feat: scaffold Next.js app with ARIT NET 11 tokens`

### Task 2: Docker Compose, schema, seed

**Files:**
- Create: `docker-compose.yml` (services `mysql` 3306, `mysql-test` 3307 with `tmpfs`), `.env.example`, `drizzle.config.ts`, `src/server/db/client.ts`, `src/server/db/schema.ts`, `src/server/db/seed.ts`, `tests/helpers/db.ts`
- Test: `tests/server/db/schema.test.ts`

**Interfaces:**
- Produces: `getDb(): MySql2Database<typeof schema>`; `schema` exports tables `users, userRoles, sessions, magicLinks, universities, attendees, consents, qrTokens, settings, auditLogs, emailLogs, announcements, agendaItems, sponsors` (P0/P1 subset of spec §8; `sponsors` read-only here for public page). `resetTestDb(): Promise<Db>` truncates all tables and reseeds.
- Enums (string unions exported from schema): `Role = "attendee"|"staff"|"sponsor"|"organizer"|"admin"`, `AttendeeStatus = "pending"|"confirmed"|"cancelled"|"waitlist"`, `ConsentPurpose = "event_ops"|"sponsor_share"`.
- `seed()` inserts universities with codes `RMUTL, RMUTT, RMUTP, RMUTK, RMUTSV, RMUTSB, RMUTI, RMUTR, RMUTTO, OTHER` (Thai/English names) and settings `registration_open=true`, `registration_capacity=1500`, `registration_closes_at=null`, `profile_edit_until=null`.

- [ ] **Step 1: Write the failing tests:** (a) `seed` → `universities` count is 10 and includes code `RMUTL`; (b) inserting attendee `first_name_th = "ณัฏฐ์ฐิตา"`, `last_name_th = "ศรีสุวรรณ์ปัญญาวงศ์"` round-trips byte-identical; (c) inserting two attendees with the same `pass_code` throws a duplicate-key error; (d) two `users` with the same email throw.
- [ ] **Step 2:** `docker compose up -d mysql-test`; run `npm test -- tests/server/db`. Expected: FAIL (no schema).
- [ ] **Step 3:** Implement schema (tables `utf8mb4_unicode_ci`; unique `users.email`, `attendees.pass_code`, `attendees.user_id`; index `attendees(status)`, `attendees(university_id)`), `npx drizzle-kit generate`, migration runner used by `resetTestDb`, and `seed.ts`.
- [ ] **Step 4:** Run tests. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add MySQL schema, migrations and seed`

### Task 3: Pass code and signed QR token

**Files:**
- Create: `src/server/pass/code.ts`, `src/server/pass/token.ts`
- Test: `tests/server/pass/code.test.ts`, `tests/server/pass/token.test.ts`

**Interfaces:**
- Produces:
  - `generatePassCode(random?: (n: number) => number): string`
  - `issuePassToken(db, attendeeId: number): Promise<string>` — revokes previous active tokens, inserts `qr_tokens` row (stores sha256 of payload), returns payload.
  - `verifyPassToken(db, payload: string): Promise<{ ok: true; attendeeId: number } | { ok: false; reason: "malformed" | "bad_signature" | "revoked" | "not_found" }>`

- [ ] **Step 1: Write the failing tests:** code matches `/^AN11-[23456789A-HJ-NP-Z]{4}$/` over 1,000 runs; issued token verifies `ok: true` with the right id; changing the attendeeId segment → `bad_signature`; signed with another secret → `bad_signature`; `"hello"` → `malformed` (no throw); issuing a second token makes the first → `revoked`; token for deleted attendee → `not_found`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement with `crypto.createHmac("sha256", PASS_TOKEN_SECRET)` over `v1.<attendeeId>.<tokenId>`, `crypto.randomInt` for the code, `timingSafeEqual` for comparison.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add pass code and HMAC QR token`

### Task 4: Mail, magic-link sign-in, sessions, RBAC, audit

**Files:**
- Create: `src/server/mail/mailer.ts`, `src/server/mail/templates.ts`, `src/server/auth/magic-link.ts`, `src/server/auth/session.ts`, `src/server/auth/rbac.ts`, `src/server/audit/log.ts`, `src/app/api/auth/link/route.ts`, `src/app/auth/verify/route.ts`, `src/app/(public)/signin/page.tsx`
- Test: `tests/server/auth/*.test.ts`, `tests/server/audit/log.test.ts`

**Interfaces:**
- Produces:
  - `sendMail(msg: { to: string; subject: string; html: string; text: string }): Promise<void>` — `SMTP_URL=memory://` uses an in-memory outbox; `getOutbox(): Mail[]` for tests.
  - `requestMagicLink(db, email: string, purpose: "signin" | "confirm"): Promise<void>` — always resolves (no account enumeration); sends only if user exists; at most 1 mail per email per 60 s.
  - `consumeMagicLink(db, token: string): Promise<{ ok: true; userId: number; purpose: "signin" | "confirm" } | { ok: false; reason: "invalid" | "expired" | "used" }>`
  - `createSession(db, userId): Promise<string>`, `getSessionUser(db, cookieValue): Promise<SessionUser | null>`, `destroySession(db, cookieValue)`; `SessionUser = { id: number; email: string; roles: Role[] }`.
  - `requireRole(user: SessionUser | null, ...roles: Role[]): SessionUser` — throws `HttpError(401)` if null, `HttpError(403)` if no role matches.
  - `writeAudit(db, e: { actorId: number | null; action: string; entity: string; entityId: string; before?: unknown; after?: unknown; ip?: string }): Promise<void>`
  - `/auth/verify?token=` consumes the link; for purpose `confirm` sets attendee `pending → confirmed`, `confirmed_at`, issues pass token; creates session; redirects to `/me/pass`. On failure redirects to `/signin?error=<reason>`.

- [ ] **Step 1: Write the failing tests:** link consumed once → ok; second use → `used`; after 15 min (fake timers) → `expired`; unknown email → resolves and outbox empty; two requests within 60 s → one mail; session round-trips user with roles; `requireRole(null)` → 401, `requireRole(attendee, "organizer")` → 403; `writeAudit` stores before/after JSON.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. Tokens are 32 random bytes base64url; store only sha256. Signin page shows Thai messages for each `error` reason with a resend form.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add magic-link auth, sessions, RBAC and audit log`

### Task 5: Registration service and API

**Files:**
- Create: `src/server/registration/schema.ts`, `src/server/registration/service.ts`, `src/server/settings/service.ts`, `src/app/api/register/route.ts`
- Test: `tests/server/registration/service.test.ts`

**Interfaces:**
- Consumes: `generatePassCode`, `requestMagicLink`, `sendMail`, `writeAudit`.
- Produces:
  - `registrationSchema` (Zod): `prefix, firstNameTh, lastNameTh, firstNameEn, lastNameEn, email, phone (Thai mobile /^0\d{8,9}$/ after stripping spaces and dashes), universityCode, organization, position, attendeeType ("staff_member"|"executive"|"guest"), diet ("normal"|"vegetarian"|"halal"|"allergy"), dietNote?, shirtSize? ("S"|"M"|"L"|"XL"|"2XL"|"3XL"), consentEventOps: literal(true), consentSponsorShare: boolean`. Thai error messages.
  - `register(db, input: unknown): Promise<{ status: "pending" | "waitlist" | "already_registered" | "closed"; attendeeId?: number }>`
  - `getSetting<T>(db, key): Promise<T>`, `setSetting(db, key, value, actorId)`
  - `POST /api/register` → 201 `{status}` / 400 `{errors}` (Zod flattened) / 409 when closed.

- [ ] **Step 1: Write the failing tests:** valid input → `pending`, attendee row, two consent rows with version `2026-12-v1`, one `confirm` mail in outbox; missing `consentEventOps` → Zod error on that field; `" Somchai@Mail.COM "` then `"somchai@mail.com"` → second returns `already_registered`, still 1 attendee, still 1 mail; `registration_open=false` → `closed`; `registration_closes_at` in the past → `closed`; capacity 1 with one existing `pending` → `waitlist`; **race:** capacity 1, `Promise.all` of two distinct registrations → exactly one `pending`, one `waitlist`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement in a transaction: `SELECT … FROM settings WHERE key='registration_capacity' FOR UPDATE` to serialise the seat count, count `status IN ('pending','confirmed')`, insert user + attendee (retry once on pass-code collision) + consents, audit `attendee.register`, then send confirm link after commit.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add registration service with capacity and waitlist`

### Task 6: Registration form page

**Files:**
- Create: `src/app/(public)/register/page.tsx`, `src/app/(public)/register/RegisterForm.tsx`, `src/components/Field.tsx`, `src/components/Button.tsx`
- Test: `tests/app/register-form.test.tsx`

**Interfaces:**
- Consumes: `POST /api/register`, `registrationSchema`.

- [ ] **Step 1: Write the failing tests:** step 1 shows fields and a university `<select>` with 10 options (9 มทร. + `อื่น ๆ`); "ถัดไป" with empty name shows `กรุณากรอกชื่อ` linked by `aria-describedby`; step 2 shows two consent checkboxes, the `event_ops` one marked required; submit button disables while pending (no double submit); on `{status:"pending"}` shows `ตรวจสอบอีเมลเพื่อยืนยันการลงทะเบียน`; on `waitlist` shows the waitlist message; on `closed` shows `ปิดรับลงทะเบียนแล้ว`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement as a client component, validating with the shared Zod schema; controls use `border-neutral-450` (DD-006); mobile-first single column.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add two-step registration form`

### Task 7: Attendee profile and QR pass

**Files:**
- Create: `src/server/attendees/profile.ts`, `src/app/api/me/route.ts`, `src/app/api/me/pass/route.ts`, `src/app/(attendee)/me/page.tsx`, `src/app/(attendee)/me/pass/page.tsx`, `src/components/PassCard.tsx`
- Test: `tests/server/attendees/profile.test.ts`, `tests/app/pass-card.test.tsx`

**Interfaces:**
- Consumes: `getSessionUser`, `requireRole`, `issuePassToken`, `writeAudit`.
- Produces:
  - `getPass(db, userId): Promise<{ attendee: { nameTh: string; nameEn: string; university: string; passCode: string }; qrSvg: string } | { status: "pending" | "cancelled" | "waitlist" }>` — confirmed only; reuses the active token, issues one if none.
  - `updateProfile(db, userId, patch): Promise<void>` — fields except email; rejects after `profile_edit_until`; audited.
  - `cancelRegistration(db, userId): Promise<void>` — status `cancelled`, revokes tokens, audited.
  - `<PassCard nameTh nameEn university passCode qrSvg />`

- [ ] **Step 1: Write the failing tests:** confirmed attendee → `getPass` returns an SVG string starting `<svg` and the pass code; pending → `{status:"pending"}`; after cancel, the old token's `verifyPassToken` → `revoked`; `updateProfile` after deadline throws `HttpError(403)`; `PassCard` renders the long Thai name from Review Focus #5 in full (text content equality) inside an element without `overflow:hidden`/`truncate` classes, and pass code in `nums-tabular`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. QR via `qrcode.toString(payload, { type: "svg", errorCorrectionLevel: "M", margin: 2 })`. Pass header uses `.theme-dark` + `LogoPlaceholder variant="on-dark"`. Booth progress block is omitted until P2.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add attendee profile and QR pass`

### Task 8: Public content pages

**Files:**
- Create: `src/app/(public)/agenda/page.tsx`, `src/app/(public)/sponsors/page.tsx`, `src/app/(public)/travel/page.tsx`, public header/footer in `src/app/(public)/layout.tsx`
- Test: `tests/app/public-pages.test.tsx`

**Interfaces:**
- Consumes: `agendaItems`, `sponsors`, `announcements`, `settings` (`travel_markdown`).

- [ ] **Step 1: Write the failing tests:** agenda groups seeded items by day, sorted by `starts_at`, times shown as `HH:mm` in Asia/Bangkok; sponsors page lists seeded sponsors; empty agenda shows `กำหนดการจะประกาศเร็ว ๆ นี้`; footer is `.theme-dark`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement as server components reading the DB; travel content rendered from Markdown stored in settings.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add agenda, sponsors and travel pages`

### Task 9: Admin attendees and analytics overview

**Files:**
- Create: `src/server/attendees/admin.ts`, `src/server/analytics/overview.ts`, `src/app/api/admin/attendees/route.ts`, `src/app/api/admin/attendees/export/route.ts`, `src/app/api/admin/analytics/overview/route.ts`, `src/app/(admin)/admin/page.tsx`, `src/app/(admin)/admin/attendees/page.tsx`, `src/components/StatTile.tsx`, `src/components/BarList.tsx`
- Test: `tests/server/attendees/admin.test.ts`, `tests/server/analytics/overview.test.ts`, `tests/app/admin-guard.test.ts`

**Interfaces:**
- Consumes: `requireRole(user, "organizer", "admin")`, `writeAudit`, `chartColors`.
- Produces:
  - `listAttendees(db, q: { search?: string; status?: AttendeeStatus; universityCode?: string; page: number; pageSize: number }): Promise<{ rows: AttendeeRow[]; total: number }>` — search matches Thai/English names, email, pass code.
  - `exportAttendeesCsv(db, q): Promise<string>` — UTF-8 **with BOM** (so Excel shows Thai), columns: pass_code, name_th, name_en, email, phone, university, organization, position, type, diet, diet_note, shirt_size, status, confirmed_at, sponsor_share_consent. Audited as `attendee.export`.
  - `getOverview(db): Promise<{ funnel: { registered: number; confirmed: number; cancelled: number; waitlist: number }; dailyRegistrations: { date: string; count: number; cumulative: number }[]; byUniversity: { code: string; nameTh: string; count: number }[]; diet: Record<string, number>; shirt: Record<string, number> }>` — `byUniversity` sorted desc, includes zero-count universities; dates in Asia/Bangkok.
  - Admin pages: dashboard with StatTiles + daily line + `BarList` (single colour `#23428F`); attendee table with filters, cancel/resend-confirm actions, export button. Polls overview every 30 s.

- [ ] **Step 1: Write the failing tests:** overview funnel counts match a seeded mix (3 pending, 4 confirmed, 1 cancelled, 2 waitlist → registered 10); `byUniversity` length 10, sorted desc, zero rows present; registration at 23:30 UTC counts on the next Bangkok date; CSV starts with `﻿`, has header row, escapes a comma in organization; search `ณัฏฐ์` finds the Thai-named attendee; `GET /api/admin/analytics/overview` as attendee → 403, anonymous → 401.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement. A `npm run create-admin -- <email>` script grants `admin` to an existing or new user (first organizer bootstrap).
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add admin attendee management and registration analytics`

### Task 10: Container build, NGINX, end-to-end

**Files:**
- Create: `Dockerfile`, `deploy/nginx.conf`, `playwright.config.ts`, `e2e/register.spec.ts`; Modify: `docker-compose.yml` (add `app`, `nginx`), `README.md` (run/deploy section)
- Test: `e2e/register.spec.ts`

**Interfaces:**
- Consumes: everything above. Test-only route `GET /api/test/outbox` enabled **only** when `NODE_ENV !== "production"` and `SMTP_URL=memory://`.

- [ ] **Step 1: Write the failing e2e test:** visit `/`, click `ลงทะเบียน`, fill both steps, submit, read confirm link from `/api/test/outbox`, open it, land on `/me/pass`, see pass code matching `/AN11-/` and an `svg` QR; visit `/admin` → redirected to `/signin`.
- [ ] **Step 2:** `docker compose up -d --build`; run `npx playwright test`. Expected: FAIL until app/nginx are wired.
- [ ] **Step 3:** Implement: Next `output: "standalone"`; Dockerfile runs migrations then `node server.js`; NGINX terminates TLS (self-signed in dev), proxies to app, gzip, `limit_req` 10 r/s burst 20 on `/api/register` and `/api/auth/`.
- [ ] **Step 4:** Run `npx playwright test` and `npm test`. Expected: all PASS.
- [ ] **Step 5: Commit** `chore: add Docker build, NGINX config and registration e2e`
