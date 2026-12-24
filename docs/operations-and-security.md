# Operations, Security & Release Runbook

## 1. Local Setup & Verification Commands
Because the local Windows PHP 8.5.5 `php.ini` does not enable `pdo_sqlite`, `sqlite3`, or `fileinfo` by default, run PHP/Artisan/PHPUnit with:
```powershell
php -d extension=pdo_sqlite -d extension=sqlite3 -d extension=fileinfo artisan migrate --seed
php -d extension=pdo_sqlite -d extension=sqlite3 -d extension=fileinfo vendor/bin/phpunit
php -d extension=pdo_sqlite -d extension=sqlite3 -d extension=fileinfo -S 127.0.0.1:8000 -t public
npm run typecheck
npm run build
```

## 2. Seeded Demo Accounts (Local / Staging Only)
- **Platform Admin:** `admin@healthcaremall.in` / `AdminDemo#2026`
- **Tenant A (`chandigarh-pharma` — Growth Plan):**
  - Owner: `owner@chandigarhpharma.demo` / `DemoPass#2026`
  - Manager: `manager@chandigarhpharma.demo` / `DemoPass#2026`
  - MR: `mr@chandigarhpharma.demo` / `DemoPass#2026`
  - Finance: `finance@chandigarhpharma.demo` / `DemoPass#2026`
- **Tenant B (`apex-medtech` — Starter Plan):**
  - Owner: `owner@apexmedtech.demo` / `DemoPass#2026`

## 3. Security Controls Implemented
- **Tenant Isolation:** `ResolveTenantContext` resolves `{tenant}` slug against authenticated active `Membership` only; `BelongsToTenant` scopes queries; foreign IDs return scoped 404.
- **Role-Based Access:** Owners, Managers, MRs, Finance, and Analysts have explicit route/controller enforcement; suspended memberships are immediately blocked.
- **Commerce & Webhooks:** Server-side order pricing; `RazorpayWebhookService` verifies raw-body HMAC-SHA256 signature, deduplicates via `webhook_events`, checks amount/currency, and revokes `DownloadEntitlement` on `refund.processed`.
- **File & Export Safety:** Private storage for digital downloads served via time-limited signed routes (`URL::temporarySignedRoute`); CSV exports sanitize formula prefixes (`=`, `+`, `-`, `@`, `\t`, `\r`).
- **Compliance (DPDP / UCPMP):** Consent checkboxes on leads and directory enquiries, DPDP privacy request logging in `/account`, educational & verification disclaimers, and no patient/prescription data collection.

## 4. Backup & Restore Rehearsal
- **Legacy Static Site:** Preserved intact on Git branch `main` (`chore: baseline snapshot of legacy static site`).
- **Database:** Back up MySQL (`mysqldump --single-transaction`) or SQLite (`sqlite3 database/database.sqlite ".backup backup.sqlite"`) daily with encrypted off-site storage and periodic restore verification before production releases.
