# HealthcareMall.in V2 — Release & Channel Activation Gates

| Channel / Gate | Owner / Reviewer | Required Evidence Before Live Activation | Current Local Status |
| --- | --- | --- | --- |
| **Phase 00: Backup & Restore** | Engineering + Owner | Full production code/DB/media encrypted backup & restore rehearsal | **PARTIAL / BLOCKED on live host access** (Local workspace snapshot archived on `legacy-static-v0`) |
| **Tenant Isolation & RBAC** | Engineering + Security | Two-tenant isolation, role denial, suspended membership, API v1 tests | **PASS** (`TenantIsolationTest`, `SecurityAndExtrasTest`) |
| **HCM Automation (Pharma)** | Product + Owner | Team, CRM, Tour Plan, DCR, Expense, Target, CSV export tests | **PASS** (`PharmaWorkflowTest`) |
| **HCM Marketplace (Digital)** | Finance + Engineering | Razorpay HMAC webhook, idempotency, signed download, refund revocation | **PASS (Sandbox)** (`CommerceWebhookTest`); awaits live Razorpay keys |
| **HCM Affiliate (`affiliate_channel`)** | Affiliate Ops + Legal | Amazon Associates approved site/terms, Special Links, hybrid-site clearance | **DEMO ONLY** (Seeded with synthetic demo links; disabled before prod) |
| **HCM Own Brands (`own_brands_checkout`)** | Regulatory + QA + Finance | SKU-specific licence, manufacturer/seller auth, FEFO lot release, recall drill | **DISABLED** (`own_brands_checkout = false`; FEFO & recall tested in `V2AffiliateAndOwnBrandsTest`) |
| **HCM Connect (Directory)** | Moderation + Owner | Verified check scope/expiry, consented enquiry routing, anti-spam | **PASS** (`DirectoryAndCmsTest`) |
| **Phase 12: Production Cutover** | Owner Sign-Off | Staging UAT, MySQL/Redis rehearsal, DNS/SSL, legal/DPDP/UCPMP review | **STOPPED — Awaiting Owner Authorization** |
