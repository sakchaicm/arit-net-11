# ARIT NET 11 — Foundation & Registration Implementation Plan (P0 + P1)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a deployable Next.js app with the public site from the "Landing Page" canvas, 3-step individual and group registration, magic-link login, a signed QR pass, and an organizer view to list/export attendees and see the registration funnel.

**Architecture:** One Next.js App Router app on Vercel (pages + Route Handlers) with external MySQL 8 via Drizzle ORM and `mysql2`. Domain logic lives in TypeScript service modules under `src/server/*` that take a `db` handle. Database migrations run separately and database tests use an isolated MySQL schema.

**Tech Stack:** Next.js (App Router) · React · TypeScript strict · Tailwind CSS v4 · MySQL + Drizzle ORM + `mysql2` · Zod · Nodemailer · `qrcode` · Vitest + Testing Library · Playwright · Vercel.

**Spec:** `docs/superpowers/specs/2026-12-11-arit-net-11-platform-design.md` v0.2 — covers §4.1 (FR-PUB-01…07), §4.2 (FR-REG-01…06, 08), §4.3 FR-QR-01/02/04, §4.6 FR-ADM-01/06, §5.1 funnel + per-university + diet, §7, §8 tables needed here, §12 P0–P1.
**UI source:** canvas https://claude.ai/artifact/7fWaJk7ta5K37dFmepuB5q, page "Landing Page" (artboards Home, About, Schedule, Speakers, Venue, Sponsors, Register, Login) and page "Design System" artboard "05 Components". Implementers read the matching artboard before building a page and copy its Thai labels exactly.

## Global Constraints

- Node.js 24, npm and TypeScript `strict: true`.
- Styling only through `src/styles/tokens.css` utilities and `src/config/brand.ts`; no new hex colours in components. Layout per canvas: container `max-w-[72rem]`, radius 8 controls / 12 cards / 16 CTA band & pass card, touch targets ≥ 44px, body line-height 1.75.
- Charts use `chartColors` / `chartSequential` only; the 9 universities are one colour `#23428F` sorted by count (DD-004).
- Fonts via `src/config/fonts.ts` (Anuphan headings 600/700, Noto Sans Thai + Inter body, tabular numerals); `<html lang="th">`.
- `.theme-dark` only on: home Hero, Footer, Login left panel, QR pass header (navy + 8px gold bottom border). No decorative patterns anywhere in this plan.
- Accent gold button (navy text) at most one per screen; primary buttons `#23428F`.
- Logo: `logoAssets` placeholders only (src `null` → labelled placeholder box with `role="img"` and the asset's `alt`); never draw/trace the logo (DD-010).
- Event facts (dates, venue, registration window, contacts) come from `settings`; when empty, render the canvas placeholder text `[รอประกาศ]`. Never hard-code them.
- Public routes: `/`, `/about`, `/schedule`, `/speakers`, `/venue`, `/sponsors`, `/privacy`, `/registration`, `/login`. Attendee: `/me`, `/me/pass`. Admin: `/admin…`.
- All emails normalised `trim().toLowerCase()` before storage and lookup. Phone: strip spaces/dashes, must match `/^0\d{9}$/` (10 digits) with message `กรอกหมายเลขโทรศัพท์ 10 หลัก`.
- Secrets from env only: `DATABASE_URL`, `PASS_TOKEN_SECRET` (≥ 32 bytes), `SESSION_SECRET`, `SMTP_URL`, `APP_URL`.
- Pass code: `AN11-` + 4 chars from `23456789ABCDEFGHJKLMNPQRSTUVWXYZ`.
- QR payload: `v1.<attendeeId>.<tokenId>.<base64url HMAC-SHA256>`; compare with `crypto.timingSafeEqual`.
- Login is magic link only (no password, no OTP). Link lifetime 15 min for attendees, 10 min for users holding any non-attendee role; single use. Session cookie `httpOnly`, `secure` in prod, `sameSite=lax`, stored hashed; expiry 14 days (attendee-only) / 12 hours (any other role).
- PDPA: consent `event_ops` required, `sponsor_share` optional; store privacy-notice `version` (initial `"2026-12-v1"`) and timestamp. Group registration never records consent on someone else's behalf.

## Deferred from this plan

- FR-REG-07 CSV import, FR-ADM-02 content-editing UI (speakers, sessions, venue, hotels, attendee types, settings — seeded via `seed.ts` and editable by SQL until then), FR-ADM-03 sponsor/booth admin, FR-ADM-04 staff account UI (bootstrap script only), FR-ADM-05 group email, FR-QR-03 save-as-image/PDF/Wallet → **next plan (P1.5/P2)**.
- Single-page anchor variant of the landing page (canvas Artboard "Landing Page"): not built; multi-page chosen in spec §4.1.

## Review Focus

1. **Same person registers twice** (double submit, or `Somchai@Mail.com ` vs `somchai@mail.com`, or listed in a group *and* registering alone) → one attendee, the second request reports `already_registered`, at most one confirm mail per 60 s. Tests in Task 5.
2. **Last seat race:** two registrations arrive together with 1 seat left → exactly one `pending`, one `waitlist`. Test in Task 5.
3. **Magic link reused or expired** → rejected with a Thai message on `/login` and a resend form. Test in Task 4.
4. **Revoked or tampered QR** → `verifyPassToken` returns `{ ok: false, reason }`, never throws. Test in Task 3.
5. **Long Thai names with stacked marks** (`ณัฏฐ์ฐิตา ศรีสุวรรณ์ปัญญาวงศ์`) → stored intact (utf8mb4) and the pass card wraps without clipping. Tests in Task 2 and Task 8.

---

## File Structure

```
vercel.json · .vercelignore · .env.example · drizzle.config.ts
vitest.config.ts · vitest.setup.ts · playwright.config.ts
src/app/
  layout.tsx · globals.css
  (public)/layout.tsx                 SiteHeader + SiteFooter
  (public)/page.tsx · about/ · schedule/ · speakers/ · venue/ · sponsors/ · privacy/   (each page.tsx)
  (public)/registration/page.tsx · RegistrationWizard.tsx · GroupRegistration.tsx
  (public)/login/page.tsx · auth/verify/route.ts
  (attendee)/me/page.tsx · (attendee)/me/pass/page.tsx
  (admin)/admin/page.tsx · (admin)/admin/attendees/page.tsx
  api/register/route.ts · api/register/group/route.ts · api/auth/link/route.ts
  api/me/route.ts · api/me/pass/route.ts
  api/admin/attendees/route.ts · api/admin/attendees/export/route.ts · api/admin/analytics/overview/route.ts
src/components/
  site/SiteHeader.tsx · SiteFooter.tsx · PageHero.tsx · CtaBand.tsx
  ui/Button.tsx · Badge.tsx · Alert.tsx · Field.tsx · Stepper.tsx · Tabs.tsx · StatTile.tsx · BarList.tsx
  LogoPlaceholder.tsx · PictureSlot.tsx · QRPassCard.tsx
src/server/
  db/client.ts · db/schema.ts · db/seed.ts
  content/public.ts                   read models for public pages
  settings/service.ts
  pass/token.ts · pass/code.ts
  auth/session.ts · auth/magic-link.ts · auth/rbac.ts
  mail/mailer.ts · mail/templates.ts
  registration/schema.ts · registration/service.ts
  attendees/profile.ts · attendees/admin.ts
  analytics/overview.ts · audit/log.ts
tests/ (mirrors src; tests/helpers/db.ts resets the test DB)
e2e/register.spec.ts
```

---

### Task 1: Scaffold app with tokens and UI primitives

**Files:**
- Create: Next.js scaffold, `src/app/layout.tsx`, `src/app/globals.css`, `src/components/ui/*`, `src/components/LogoPlaceholder.tsx`, `src/components/PictureSlot.tsx`, `vitest.config.ts`, `vitest.setup.ts`
- Test: `tests/components/ui.test.tsx`

**Interfaces:**
- Produces: `@/*` alias → `src/*`; `npm test`.
  - `<Button variant="primary"|"accent"|"secondary"|"ghost"|"danger" size="sm"|"md"|"lg"|"xl" asChild? />` (heights 36/44/48/56)
  - `<Badge tone="neutral"|"brand"|"gold"|"success"|"warning"|"danger" />`
  - `<Alert tone="info"|"success"|"warning"|"danger" title? />` (icon + text, never colour alone)
  - `<Field label hint? error? required? />` wiring `aria-describedby` / `aria-invalid`; required label suffix `(จำเป็น)`, optional `(ไม่บังคับ)`
  - `<Stepper steps: string[] current: number />`, `<Tabs label items onChange />` (`role="tablist"`, arrow-key nav)
  - `<LogoPlaceholder variant="on-light"|"on-dark" height: number />`, `<PictureSlot label ratio />`

- [ ] **Step 1:** `npx create-next-app@latest . --ts --tailwind --app --src-dir --import-alias "@/*" --eslint --use-npm`, keeping `src/config/*` and `src/styles/tokens.css`. `globals.css` = `@import "tailwindcss"; @import "../styles/tokens.css";`; layout applies `fontVariables`, `lang="th"`. Run `npm run build`. Expected: success (first compile of `fonts.ts`; if next/font rejects a weight/subset, fix it and log it in `DESIGN-DECISION-LOG.md`).
- [ ] **Step 2: Write the failing tests:** Button `variant="accent"` has navy text class and min-height 44 at `md`; `Field` with `error="x"` sets `aria-invalid="true"` and `aria-describedby` pointing at the error text; required Field label ends with `(จำเป็น)`; `Tabs` moves selection with ArrowRight; `Alert tone="warning"` renders an `svg` icon; `LogoPlaceholder` has `role="img"` named `ARIT NET 11 — 9 Rajamangala University`.
- [ ] **Step 3:** Install `vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom`; run `npm test`. Expected: FAIL.
- [ ] **Step 4:** Implement the primitives against canvas "05 Components" (colours via token utilities only).
- [ ] **Step 5:** Run `npm test`. Expected: PASS.
- [ ] **Step 6: Commit** `feat: scaffold Next.js app with tokens and UI primitives`

### Task 2: MySQL schema and seed

**Files:**
- Use `.env.example` for connection settings. Create `drizzle.config.ts`, `src/server/db/client.ts`, `src/server/db/schema.ts`, `src/server/db/seed.ts`, `src/server/settings/service.ts`, `tests/helpers/db.ts`.
- Test: `tests/server/db/schema.test.ts`, `tests/server/settings/service.test.ts`

**Interfaces:**
- Produces: `getDb()`; tables `users, userRoles, authSessions, magicLinks, universities, attendeeTypes, attendees, consents, qrTokens, eventDays, sessions, speakers, hotels, sponsors, settings, auditLogs, emailLogs` (columns per spec §8). `resetTestDb(): Promise<Db>`.
  - Types: `Role`, `AttendeeStatus = "pending"|"confirmed"|"cancelled"|"waitlist"`, `Diet = "normal"|"vegetarian"|"halal"|"allergy"`, `ConsentPurpose`.
  - `getSetting<K extends SettingKey>(db, key: K): Promise<SettingValue<K>>`, `setSetting(db, key, value, actorId)`. Keys: `event_dates_text`, `venue_name`, `venue_address`, `venue_room`, `venue_map_url`, `venue_map_image_url`, `travel_car_md`, `travel_public_md`, `travel_plane_md`, `about_concept_md`, `contact_email`, `contact_phone`, `privacy_notice_md`, `privacy_notice_version`, `registration_open` (bool), `registration_opens_at`, `registration_closes_at`, `registration_capacity` (number), `profile_edit_until`. Unset text keys return `null`.
- `seed()` inserts: 10 universities in alphabetical Thai order (กรุงเทพ, ตะวันออก, ธัญบุรี, พระนคร, รัตนโกสินทร์, ล้านนา, ศรีวิชัย, สุวรรณภูมิ, อีสาน, then `อื่น ๆ` last) with `short_name_th` `มทร.xxx`, `is_host` true only for `RMUTL`; one placeholder attendee type `ผู้เข้าร่วมทั่วไป`; `registration_open=true`, `registration_capacity=1500`, `privacy_notice_version="2026-12-v1"`.

- [ ] **Step 1: Write the failing tests:** universities count 10, `RMUTL` is host, `OTHER` sorts last; Thai name round-trips byte-identical; duplicate `pass_code` and duplicate `users.email` each throw; `getSetting(db,"venue_name")` → `null` before set, value after `setSetting`.
- [ ] **Step 2:** Configure the test database connection for an isolated MySQL schema and run `npm test -- tests/server`. Expected: FAIL.
- [ ] **Step 3:** Implement (utf8mb4_unicode_ci; unique `users.email`, `attendees.pass_code`, `attendees.user_id`; indexes on `attendees(status)`, `attendees(university_id)`), `drizzle-kit generate`, migration runner in `resetTestDb`, seed.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add MySQL schema, settings and seed`

### Task 3: Pass code and signed QR token

**Files:** Create `src/server/pass/code.ts`, `src/server/pass/token.ts`; Test `tests/server/pass/*.test.ts`

**Interfaces:**
- Produces: `generatePassCode(): string`; `issuePassToken(db, attendeeId: number): Promise<string>` (revokes previous, stores sha256); `verifyPassToken(db, payload: string): Promise<{ ok: true; attendeeId: number } | { ok: false; reason: "malformed"|"bad_signature"|"revoked"|"not_found" }>`.

- [ ] **Step 1: Write the failing tests:** code matches `/^AN11-[23456789A-HJ-NP-Z]{4}$/` ×1000; issued token → ok with id; edited id → `bad_signature`; other secret → `bad_signature`; `"hello"` → `malformed`; second issue → first `revoked`; deleted attendee → `not_found`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement with `createHmac("sha256")`, `randomInt`, `timingSafeEqual`.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add pass code and HMAC QR token`

### Task 4: Mail, magic-link login, sessions, RBAC, audit

**Files:**
- Create: `src/server/mail/*`, `src/server/auth/*`, `src/server/audit/log.ts`, `src/app/api/auth/link/route.ts`, `src/app/auth/verify/route.ts`, `src/app/(public)/login/page.tsx`
- Test: `tests/server/auth/*.test.ts`, `tests/server/audit/log.test.ts`, `tests/app/login.test.tsx`

**Interfaces:**
- Produces:
  - `sendMail({to,subject,html,text})`; `SMTP_URL=memory://` → in-memory outbox, `getOutbox()`.
  - `requestMagicLink(db, email, purpose: "signin"|"confirm"): Promise<void>` — always resolves; sends only if the user exists; ≤ 1 mail per email per 60 s; lifetime by role (Global Constraints).
  - `consumeMagicLink(db, token): Promise<{ ok: true; userId: number; purpose } | { ok: false; reason: "invalid"|"expired"|"used" }>`
  - `createSession(db, userId): Promise<string>`, `getSessionUser(db, cookie): Promise<SessionUser|null>`, `destroySession(db, cookie)`; `SessionUser = { id; email; roles: Role[] }`.
  - `requireRole(user, ...roles): SessionUser` — `HttpError(401)` / `HttpError(403)`.
  - `writeAudit(db, { actorId, action, entity, entityId, before?, after?, ip? })`
  - `/auth/verify?token=`: purpose `confirm` sets `pending → confirmed`, `confirmed_at`, issues pass token, emails the pass; creates session; redirects `/me/pass`. Failure → `/login?error=<reason>`.
  - `/login` page per canvas "เข้าสู่ระบบ": left `.theme-dark` panel (logo, "บัตร QR และความคืบหน้าการเยี่ยมชมบูธ อยู่ในบัญชีของท่าน"), form `อีเมล (จำเป็น)` + button `ส่งลิงก์เข้าสู่ระบบ`, links to `/registration` and the staff line (same page). After submit always shows the same "ส่งลิงก์แล้ว" message.

- [ ] **Step 1: Write the failing tests:** link once → ok, again → `used`; after 15 min → `expired`; organizer link after 10 min → `expired`; unknown email → resolves, outbox empty; two requests < 60 s → one mail; organizer session expires after 12 h, attendee after 14 days; `requireRole(null)` → 401, attendee asking `"organizer"` → 403; audit stores before/after; `/login?error=used` renders a Thai explanation and the resend form.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement (32-byte base64url tokens, store sha256 only).
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add magic-link login, sessions, RBAC and audit log`

### Task 5: Registration service (individual + group)

**Files:**
- Create: `src/server/registration/schema.ts`, `src/server/registration/service.ts`, `src/app/api/register/route.ts`, `src/app/api/register/group/route.ts`
- Test: `tests/server/registration/service.test.ts`

**Interfaces:**
- Consumes: `generatePassCode`, `requestMagicLink`, `writeAudit`, `getSetting`.
- Produces:
  - `attendeeSchema` (Zod): `prefix ("นาย"|"นาง"|"นางสาว"|"อื่น ๆ"), prefixOther?, firstNameTh, lastNameTh, fullNameEn, email, phone, universityCode, organization, position?, attendeeTypeId, diet, dietNote?` — `dietNote` required when `diet="allergy"`. Thai messages.
  - `consentSchema`: `{ consentEventOps: literal(true), consentSponsorShare: boolean, privacyVersion: string }` — version must equal current setting.
  - `register(db, input: unknown): Promise<{ status: "pending"|"waitlist"|"already_registered"|"closed" }>`
  - `registerGroup(db, coordinatorEmail: string, rows: unknown[]): Promise<{ results: { index: number; email: string; status: "invited"|"waitlist"|"already_registered"|"invalid"; errors?: Record<string,string[]> }[] } | { status: "closed" }>` — max 50 rows; rows get `status="pending"` **without consent rows**; each invitee's confirm link leads to a consent page before `confirmed`; `registered_by_user_id` set to the coordinator's user (created if absent, no attendee row).
  - `POST /api/register` → 201 / 400 `{errors}` / 409 closed. `POST /api/register/group` → 207 with per-row results.

- [ ] **Step 1: Write the failing tests:** valid → `pending`, two consent rows with version `2026-12-v1`, one confirm mail; `diet="allergy"` without note → error on `dietNote`; phone `081-234-567` → `กรอกหมายเลขโทรศัพท์ 10 หลัก`; stale `privacyVersion` → error; email case/space duplicate → `already_registered`, still one mail; `registration_open=false` or `registration_closes_at` past → `closed`; capacity 1 + existing pending → `waitlist`; **race** capacity 1 with `Promise.all` of two → one `pending`, one `waitlist`; group of 3 (one invalid phone, one already registered) → results `invited`, `invalid`, `already_registered`, 1 mail, 0 consent rows; group of 51 → rejected.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement in a transaction; lock `settings` row `registration_capacity` `FOR UPDATE` to serialise seat counting (`status IN ('pending','confirmed')`); retry once on pass-code collision; audit `attendee.register` / `attendee.register_group`; send mails after commit. Extend `/auth/verify` (Task 4) so a `confirm` link for an attendee with no `event_ops` consent redirects to `/registration/consent?token=` instead of confirming; that page records consent then confirms.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add individual and group registration with capacity and waitlist`

### Task 6: Registration wizard UI

**Files:**
- Create: `src/app/(public)/registration/page.tsx`, `RegistrationWizard.tsx`, `GroupRegistration.tsx`, `consent/page.tsx`
- Test: `tests/app/registration.test.tsx`

**Interfaces:**
- Consumes: `attendeeSchema`, `consentSchema`, `POST /api/register`, `POST /api/register/group`, `getSetting("privacy_notice_md")`, universities, attendee types.

- [ ] **Step 1: Write the failing tests** (labels exactly as canvas "ลงทะเบียน"):
  - Stepper shows `ข้อมูลผู้เข้าร่วม`, `Privacy Notice และความยินยอม`, `ตรวจทานและยืนยัน`; mode toggle `ลงทะเบียนรายคน` (selected) / `ลงทะเบียนหลายคน`.
  - Step 1 fieldsets `ข้อมูลส่วนตัว`, `สังกัด`, `อาหาร`; university select has `เลือกสังกัด` + 9 `มทร.` options + `อื่น ๆ`; `ตำแหน่ง` marked `(ไม่บังคับ)`; diet radio default `ปกติ`.
  - `ถัดไป` with empty `ชื่อ` shows its error and moves focus to the first invalid field.
  - Step 2 shows the privacy notice text, a required checkbox "ยินยอมให้ใช้ข้อมูลเพื่อการจัดงาน", an optional "แบ่งปันข้อมูลกับผู้สนับสนุนที่ไปเยี่ยมบูธ", and the allergy textarea only when diet is `แพ้อาหาร`.
  - Step 3 lists entered values with `แก้ไข` links per section; submit disables while pending; `pending` → `ลงทะเบียนเรียบร้อยแล้ว` alert + "ตรวจสอบอีเมลเพื่อยืนยัน"; `closed` → `ปิดรับลงทะเบียนแล้ว` and disabled button `ปิดรับแล้ว`.
  - Group mode: add/remove rows, submit shows per-row status badges (`รอยืนยันอีเมล`, `รายชื่อสำรอง`, error).
  - Sidebar `หลังลงทะเบียน` with 3 steps and link to `/login`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement as client components; state survives step navigation; mobile single column with sidebar below the form.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add 3-step registration wizard and group mode`

### Task 7: Public site pages

**Files:**
- Create: `src/server/content/public.ts`, `src/components/site/*`, `src/app/(public)/layout.tsx`, `(public)/page.tsx`, `about/page.tsx`, `schedule/page.tsx` (+ client `ScheduleTabs.tsx`), `speakers/page.tsx`, `venue/page.tsx`, `sponsors/page.tsx`, `privacy/page.tsx`
- Test: `tests/server/content/public.test.ts`, `tests/app/public-pages.test.tsx`

**Interfaces:**
- Produces: `getEventSummary(db)` → `{ datesText, venueName, registrationWindowText, contactEmail, contactPhone }` (nulls → `[รอประกาศ]` at render); `getSchedule(db)` → days with sessions sorted by `starts_at` (`HH:mm` Asia/Bangkok); `getSpeakers(db)`; `getVenue(db)` → venue fields + travel markdown + hotels; `getSponsorsByTier(db)` → `{ tier; sponsors[] }[]` sorted by `tier_order`; `getUniversities(db)`.

- [ ] **Step 1: Write the failing tests:**
  - Header nav labelled `เมนูหลัก` with links `/about`, `/schedule`, `/speakers`, `/venue`, `/sponsors` (labels from spec §4.1), `เข้าสู่ระบบ` → `/login`, `ลงทะเบียน` → `/registration`; mobile menu button has `aria-expanded`.
  - Footer is `.theme-dark`, shows contact or `[อีเมล]`, links `/privacy`.
  - Home: H1 equals the full conference name; hero buttons `ลงทะเบียน` (accent) and `ดูกำหนดการ`; info card shows `[วันที่ · รอประกาศ]` when unset and the setting value when set; stats 9 and 11; 4 info cards; CTA band.
  - About: 4 pillars; university list has 9 entries and `ล้านนา` carries badge `เจ้าภาพ`.
  - Schedule: tabs per day; empty → alert "กำหนดการจะประกาศเร็ว ๆ นี้"; a session at 02:00 UTC shows `09:00`.
  - Speakers: card per speaker; empty → "รายชื่อวิทยากรจะประกาศเมื่อผู้จัดงานยืนยัน".
  - Venue: `เปิดในแอปแผนที่` link uses `venue_map_url` with `target="_blank" rel="noopener"`; 3 travel cards; hotels list.
  - Sponsors: grouped by tier; booth activity 3 steps; no CTA band.
  - Privacy: renders notice and its version.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement as server components per the canvas artboards; Markdown rendered with a sanitising renderer (`react-markdown` without raw HTML).
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add public site pages from landing page design`

### Task 8: Attendee profile and QR pass

**Files:**
- Create: `src/server/attendees/profile.ts`, `src/app/api/me/route.ts`, `src/app/api/me/pass/route.ts`, `src/app/(attendee)/me/page.tsx`, `src/app/(attendee)/me/pass/page.tsx`, `src/components/QRPassCard.tsx`
- Test: `tests/server/attendees/profile.test.ts`, `tests/components/qr-pass-card.test.tsx`

**Interfaces:**
- Produces:
  - `getPass(db, userId): Promise<{ pass: { nameTh: string; fullNameEn: string; universityShort: string; organization: string; passCode: string; status: AttendeeStatus }; qrSvg: string } | { status: "pending"|"cancelled"|"waitlist" }>`
  - `updateProfile(db, userId, patch)` (no email change; rejects after `profile_edit_until` with `HttpError(403)`; audited)
  - `cancelRegistration(db, userId)` (→ `cancelled`, revokes tokens, audited; UI uses danger button `ยกเลิกการลงทะเบียน` with confirm dialog)
  - `<QRPassCard … />` per canvas component: navy header with 8px gold bottom border, logo placeholder, name, `มทร.xxx · หน่วยงาน`, QR, code in tabular numerals, status badge.

- [ ] **Step 1: Write the failing tests:** confirmed → SVG starting `<svg` + pass code; pending → `{status:"pending"}`; after cancel old token → `revoked`; edit after deadline → 403; QRPassCard renders the long Thai name fully (text equality) with no `truncate`/`line-clamp`/`overflow-hidden` on its container; badge `ยืนยันแล้ว`.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement; QR via `qrcode.toString(payload, { type: "svg", errorCorrectionLevel: "M", margin: 2 })`. Booth progress omitted until P2.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add attendee profile and QR pass`

### Task 9: Admin attendees and analytics overview

**Files:**
- Create: `src/server/attendees/admin.ts`, `src/server/analytics/overview.ts`, admin API routes, `src/app/(admin)/admin/page.tsx`, `src/app/(admin)/admin/attendees/page.tsx`, `scripts/create-admin.ts`
- Test: `tests/server/attendees/admin.test.ts`, `tests/server/analytics/overview.test.ts`, `tests/app/admin-guard.test.ts`

**Interfaces:**
- Produces:
  - `listAttendees(db, { search?, status?, universityCode?, page, pageSize }): Promise<{ rows: AttendeeRow[]; total: number }>` — search on Thai name, English name, email, pass code.
  - `exportAttendeesCsv(db, q): Promise<string>` — UTF-8 with BOM; columns `pass_code, prefix, first_name_th, last_name_th, full_name_en, email, phone, university, organization, position, attendee_type, diet, diet_note, status, registered_by, confirmed_at, sponsor_share_consent`; audited `attendee.export`.
  - `getOverview(db): Promise<{ funnel: { registered; confirmed; pending; cancelled; waitlist }; dailyRegistrations: { date; count; cumulative }[]; byUniversity: { code; shortNameTh; count }[]; diet: Record<Diet, number>; allergyNotes: string[] }>` — dates Asia/Bangkok; `byUniversity` includes zeros, sorted desc.
  - Dashboard: StatTiles `ลงทะเบียน`, `ยืนยันอีเมล` (+ `เช็กอินแล้ว` shown as `—` until P2), daily line, `BarList` single colour; attendee DataTable (columns per canvas + status badge), filters, actions resend-confirm / cancel, `Export CSV`; polls every 30 s.
  - `npm run create-admin -- <email>` grants `admin`.

- [ ] **Step 1: Write the failing tests:** seeded mix 3 pending / 4 confirmed / 1 cancelled / 2 waitlist → registered 10 and each bucket correct; `byUniversity` length 10 sorted desc with zeros; 23:30 UTC counts on next Bangkok date; CSV starts `﻿`, escapes a comma; search `ณัฏฐ์` finds the attendee; overview API as attendee → 403, anonymous → 401.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add admin attendee management and registration analytics`

### Task 10: Vercel deployment and end-to-end verification

**Files:**
- Use `vercel.json`, `.vercelignore`, and the [README deployment guide](../../../README.md#deploy-บน-vercel). Create `playwright.config.ts`, `e2e/register.spec.ts` and the test-only outbox route.

- [ ] **Step 1: Write the failing e2e test:** `/` → click `ลงทะเบียน` → complete 3 steps → read confirm link from `/api/test/outbox` → open it → `/me/pass` shows `AN11-` code and an `svg`; `/admin` anonymous → redirected to `/login`; at 375px width the header menu opens and lists 5 links.
- [ ] **Step 2:** Start the app locally with an isolated test database and run `npx playwright test`. Expected: FAIL until the full flow is implemented.
- [ ] **Step 3:** Apply migrations separately. Deploy the Next.js app to Vercel and configure the domain, per-environment variables and rate limits for public submission and login. Keep the test outbox local and deploy with live registration disabled until release requirements are met.
- [ ] **Step 4:** Run `npx playwright test` and `npm test`, then verify the deployed pages, canonical URLs, and registration status. Expected: all PASS.
- [ ] **Step 5: Commit** `chore: configure Vercel deployment and registration e2e`
