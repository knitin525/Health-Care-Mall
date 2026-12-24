# HealthcareMall.in — System Architecture

## 1. Overview & Architectural Style
HealthcareMall.in is a modular monolith built with **Laravel** (PHP 8.5), **React + TypeScript + Tailwind CSS** via **Inertia.js**, and **MySQL/InnoDB** (with SQLite supported for local development and automated test suites when MySQL is unavailable).

The platform unifies four business divisions:
1. **HCM Automation** — Multi-tenant B2B pharma field-force & back-office SaaS (Teams, Territories, Contacts, Tour Plans, DCR/Call Entries, Expenses, Targets & Sales Aggregates, Reports, Reminders).
2. **HCM Marketplace** — First-party digital product catalogue, Razorpay checkout, versioned entitlements, and private signed-URL downloads.
3. **HCM Connect** — Verified pharma & healthcare B2B supplier directory, verification workflow, and consent-based enquiry routing.
4. **HCM Resources** — Editorial CMS preserving the existing healthcare awareness mission, founder narrative (Mr. Nishant Sharma), and educational disclaimer.

## 2. Modular Monolith Structure
```text
app/
  Domain/
    Identity/   # Global users, MFA, verification, sessions
    Tenancy/    # Tenants, memberships, roles, permissions, tenant context resolver
    Pharma/     # Territories, contacts, product masters, tour plans, DCRs, expenses, targets, imports
    Commerce/   # Products, versions, licenses, cart/orders, Razorpay webhooks, signed downloads
    Directory/  # Supplier listings, verification checks, badge expiry, consented leads
    Content/    # CMS posts, revisions, categories, redirects, newsletter consent, demo/contact leads
    Billing/    # Plans, subscriptions, seat & feature entitlements
    Support/    # Tickets, privacy requests (DPDP), notification outbox
    Audit/      # Append-only audit_events, webhook_events, security redaction
  Http/
    Controllers/
    Middleware/
    Requests/
  Policies/
resources/js/
  pages/
  components/
  features/
  layouts/
```

## 3. Multi-Tenant Isolation Contract
- **Shared-schema, strict `tenant_id` scoping:** Every tenant-owned table includes `tenant_id BIGINT UNSIGNED NOT NULL` with foreign key constraints and composite indexes `(tenant_id, ...)` and composite unique keys `(tenant_id, id)` where applicable.
- **Trusted context resolution:** Tenant context is resolved exclusively from the authenticated user's active `Membership` and the route `{tenant:slug}` parameter via middleware (`ResolveTenantContext`). Client-supplied `tenant_id` payloads are never trusted.
- **Fail-closed:** If tenant context is missing or membership is suspended/inactive, operations are denied (HTTP 403/404).
- **Scoped jobs & storage:** Background jobs, exports, cache keys, and private storage paths (`tenants/{tenant_id}/...`) carry explicit `tenant_id`.
- **Platform vs Tenant authority:** Platform admin routes (`/admin/...`) are separated from tenant routes (`/app/{tenant}/...`) and do not grant implicit access to tenant operational records.

## 4. Data Conventions
- **Primary keys:** `BIGINT UNSIGNED` auto-increment internally + opaque public ULIDs (`public_id`) where exposed.
- **Currency:** Integer `paise` with explicit `currency` (`INR`).
- **Timestamps:** Stored in UTC; displayed in `Asia/Kolkata` for Indian business dates.
- **Immutability:** Financial orders/payments/invoices/refunds and `audit_events` are append-only / never hard-deleted.

## 5. Hosting & Deployment Notes
- **Target production stack:** HTTPS + Nginx/CDN + PHP-FPM + MySQL 8/InnoDB + Redis (queues/cache/rate-limits) + S3-compatible private object storage (e.g., Cloudflare R2) + Supervisor for queue workers.
- **Hostinger compatibility note:** Shared hosting plans without persistent queue workers or Redis are insufficient for reliable async exports, webhook reconciliation, and SSR. A VPS or managed Laravel-capable host is recommended before production launch.
