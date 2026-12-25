# HealthcareMall.in V2 — Architecture Decisions & Release Gates

## Key Decisions
- **D1 (Catalog Separation):** Affiliate (`/health-store`), Digital (`/marketplace`), and Physical (`/our-brands`) use separate subtype tables and separate checkout/redirect flows so affiliate offers never enter an internal cart and physical orders always enforce FEFO lot allocation.
- **D2 (Feature Flag Kill-Switches):** `feature_flags` table gates `affiliate_channel` and `own_brands_checkout` server-side.
- **D3 (Compliance Separation):** Marketing/admin submitters cannot self-approve `physical_skus`; a distinct `compliance_reviewer_id` is required.

## Release Gates
1. Zero cross-tenant leakage (PHPUnit `TenantIsolationTest`).
2. All affiliate links carry disclosure & `rel="sponsored"` with no internal cart.
3. Unapproved, expired, or recalled physical SKUs/lots are blocked server-side from checkout and dispatch.
4. Owner written sign-off before enabling live Razorpay, live affiliate links, or production DNS cutover.
