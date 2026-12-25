# HealthcareMall.in V2 — Permanent Project Rules

1. **Non-Destructive Operations:** Never run `migrate:fresh`, `db:wipe`, `git reset --hard`, or `git push --force` against existing data. Use additive migrations only.
2. **Channel & Compliance Gates:** Affiliate links and Own-Brand physical checkout remain disabled/sandbox by default until SKU-specific regulatory, seller, manufacturer, and partner approvals are documented.
3. **Strict Isolation:** Every tenant-owned table enforces `tenant_id NOT NULL` resolved from authenticated membership, never client-supplied IDs.
4. **No Clinical/Prescription Scope:** Never store patient records, private prescriptions, clinical diagnoses, or symptom-targeted medicine recommendations.
5. **No Secrets in Source:** Keep production credentials out of Git; use `.env.example` placeholders.
