# HealthcareMall.in — Legacy Migration Manifest

## 1. Preserved Legacy Source Snapshot
- **Git Tag:** `legacy-static-v0` (`465697f`)
- **Production Access Status:** Read-only public crawl performed on 24 Dec 2026; hosting/cPanel, live database export, DNS/CDN, and Search Console/analytics access were **not provided** (flagged in Missing Access Checklist).

| Legacy Path | Source Size (bytes) | SHA-256 | Category / Purpose | Target Route | HTTP Redirect | Migration Status | Verification |
| --- | ---: | --- | --- | --- | --- | --- | --- |
| `/index.html` | 8,269 | `F67021BCE81D051C61DB64E1BC18EE9665D2EC78ABCB5CC4FE607732F388FB9A` | Homepage | `/` | 301 | Mapped & Active | Tested in `DirectoryAndCmsTest` |
| `/blog.html` | 10,030 | `78B19E838A8678E9E1592C7535B20637F69E0C8CEBB7BC2FAD54CA02176AE2DF` | Blog Index | `/resources` | 301 | Mapped & Active | Tested in `DirectoryAndCmsTest` |
| `/about.html` | 6,355 | `0AC70B06DA7F1B19F4932AB67EBFF74012182485C3EF266E46518FB6748E535` | Founder (Mr. Nishant Sharma) | `/about` | 301 | Mapped & Active | Tested in `DirectoryAndCmsTest` |
| `/contact.html` | 8,769 | `995FB54F02905A0A9C0850C85B13F6556AB1A388E18154071A20CFB8262D7747` | Contact & Subscribe | `/contact` | 301 | Mapped & Active | Tested in `DirectoryAndCmsTest` |
| `/blog-single.html` | N/A (404) | N/A | Shared broken card target | `/resources` | 301 | Mapped to Resources Index | Tested in `DirectoryAndCmsTest` |
| `/assets/css/style.css` | 22,134 | `E5B251CCB4FB20B56C0EA51ABC4F822169A5489DDA3BF5E25543091F3EE47C0A` | Legacy Stylesheet | Replaced by Vite/Tailwind | N/A | Archived in `legacy-static-v0` | Verified in Git tag |

## 2. Legacy Article Drafts (Awaiting Owner Original Body Text)
All 6 legacy article titles are staged in `posts` with `status = 'draft'` and `is_legacy_migrated = true` (returning 404 publicly until original text and metadata discrepancies—such as *"Generic vs Brand Name Medicines"* May 12 vs May 08—are verified by the owner).
