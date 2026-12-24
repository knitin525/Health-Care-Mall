# Scope, Assumptions & Risk Register

## 1. Environment & Access Assumptions
- **Missing external credentials/access:** No Hostinger SSH/cPanel, live MySQL server, Razorpay live/test keys, SMTP server, or original `.docx`/CMS article bodies were provided in the workspace.
- **Local runtime:** PHP 8.5.5, Composer, Node v24.20.0, npm 11.19.0, and Git are available locally. SQLite (`pdo_sqlite`) is used for local development and automated test execution while keeping migrations MySQL/InnoDB-compatible.
- **Test-mode integrations:** Razorpay, file storage, and mail run against local/test-mode adapters with synthetic demo data and `.env.example` (zero secrets committed).

## 2. Out of Scope (Deferred per Blueprint)
- Patient records, prescriptions, e-pharmacy / medicine checkout, telemedicine, clinical AI.
- Continuous GPS employee tracking / surveillance, payroll processing.
- Third-party marketplace vendor payouts/KYC (first-party digital products only in v1).

## 3. Risk Register
| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| R1 | Cross-tenant data leak via IDOR or unscoped query | Critical | Mandatory `tenant_id` on all tenant tables, `ResolveTenantContext` middleware, policies, and two-tenant isolation feature tests |
| R2 | Unverified Razorpay webhook / client-side payment spoofing | Critical | Raw-body HMAC signature verification, `webhook_events` idempotency, amount/currency/order verification, server-only entitlement issuance |
| R3 | Missing legacy article bodies | Medium | Stage legacy titles as `draft` without inventing medical content; implement 301 redirect map |
| R4 | CSV formula injection in exports / imports | Medium | Sanitize leading `=`, `+`, `-`, `@`, tab, CR characters on CSV export and validate imports via dry-run |
| R5 | Hosting limitation on shared Hostinger plan | Medium | Document VPS/Redis/worker requirements; keep queue abstraction clean |
| R6 | Regulatory/compliance (DPDP Act 2023, UCPMP 2024) | High | Consent records, privacy request workflow, educational/verification disclaimers, no clinical/patient data, pre-launch legal review gate |
