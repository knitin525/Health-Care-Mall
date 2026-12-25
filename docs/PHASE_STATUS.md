# HealthcareMall.in V2 — Phase Status

| Phase | Scope | Status | Notes |
| --- | --- | --- | --- |
| Phase 00 | Legacy Audit, Backup & Restore Rehearsal | **Local Done / Live Access Pending** | Legacy static site preserved on tag `legacy-static-v0`; manifest & release gates recorded |
| Phase 01–03 | Foundation, Auth/Tenancy, CMS & SEO | **Completed** | Laravel 13 + Inertia + React + TS + 301 redirects + Sitemap + Mall UI |
| Phase 04 | HCM Affiliate & Editorial Discovery | **Completed (Demo/Sandbox)** | `/health-store`, outbound click tracking, admin provider/offer & idempotent CSV report import |
| Phase 05–06 | HCM Automation Core, Expenses, Targets & Plans | **Completed** | Multi-tenant isolation, DCR/Tour/Expense/Target workflows & CSV export verified |
| Phase 07 | HCM Marketplace & Digital Downloads | **Completed (Sandbox)** | Razorpay HMAC webhook + idempotency + signed URLs + refund revocation + admin publish/archive |
| Phase 08–09 | HCM Own Brands Compliance, FEFO & Recall | **Completed (Sandbox)** | Compliance reviewer separation, lot intake/QA release, FEFO allocation, recall freeze, returns QA |
| Phase 10 | HCM Connect Directory | **Completed** | Approved listings, verified scope/expiry, sponsored labels, consented enquiries |
| Phase 11 | Unified Super Admin & Feature Flags | **Completed** | Separated 5-stream finance overview, feature-flag kill switches, and all V2 admin controls |
| Phase 12 | Security, Staging UAT & Production Cutover | **Pending Owner Sign-Off** | Requires live MySQL/Redis hosting, Razorpay keys, legal review, and cutover authorization |
