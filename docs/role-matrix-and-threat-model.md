# Role Matrix, ERD Summary & Threat Model

## 1. Role-Based Access Matrix

| Capability | Platform Admin | Tenant Owner | Manager | MR | Finance | Analyst | Buyer / Applicant |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Manage Platform CMS & Directory Moderation (`/admin`) | Yes (MFA) | No | No | No | No | No | No |
| Invite / Suspend Tenant Team & Seat Limits | No | Yes | View | No | No | View | No |
| Manage Territories & Product Masters | No | Yes | Yes | View | View | View | No |
| Create / Submit Tour Plans & DCRs | No | Yes | Yes | Own | No | No | No |
| Approve / Return Tour Plans & DCRs | No | Yes | Team | No | No | No | No |
| Submit Expenses & Upload Receipts | No | Yes | Yes | Own | No | No | No |
| Approve Expenses | No | Yes | Team | No | No | No | No |
| Settle Approved Expenses | No | Yes | No | No | Yes | No | No |
| Export Tenant CSV Reports | No | Yes | Yes | No | Yes | Yes | No |
| Purchase Marketplace Assets & Signed Downloads | Yes | Yes | Yes | Yes | Yes | Yes | Own |
| Submit Directory Listing & DPDP Privacy Requests | Yes | Yes | Yes | Yes | Yes | Yes | Own |

## 2. Threat Model & Mitigations

| Threat | Vector | Mitigation |
| --- | --- | --- |
| **Cross-Tenant IDOR** | Forged `tenant_id` or foreign resource ID | `ResolveTenantContext` binds tenant from route `{tenant}` + active `Membership`; `BelongsToTenant` scopes queries; foreign IDs return scoped 404. |
| **Privilege Escalation** | MR calling approve/settle/admin endpoints | Explicit server-side role checks (`hasRole(...)`) and `EnsurePlatformAdmin` + `EnsureMfaVerified` middleware. |
| **Payment Spoofing / Replay** | Fake client callback or replayed webhook | Raw-body HMAC-SHA256 verification (`RazorpayWebhookService`), `webhook_events` unique `(provider, event_id)`, amount/currency match, `refund.processed` revokes entitlements. |
| **XSS / Clickjacking / MIME Sniffing** | Injected HTML or iframe embedding | `SecurityHeadersMiddleware` sets `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`. |
| **CSV Formula Injection** | Contact/DCR fields starting with `=`, `+`, `-`, `@` | `CsvSanitizer::cell()` prefixes dangerous leading characters with `'`. |
| **Unauthorized File Access** | Guessing receipt or digital product URLs | Files stored on private disk (`tenants/{id}/...`), served only after policy/entitlement check or `URL::temporarySignedRoute`. |
