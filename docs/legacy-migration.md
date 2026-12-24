# Legacy Site Audit & Migration Manifest

## 1. Baseline Snapshot
The untouched legacy static site was committed on Git branch `main` (`chore: baseline snapshot of legacy static site`) before any platform code was added.

| File | Size (bytes) | SHA-256 | Notes |
| --- | ---: | --- | --- |
| `index.html` | 8,269 | `F67021BCE81D051C61DB64E1BC18EE9665D2EC78ABCB5CC4FE607732F388FB9A` | Awareness hero, 3 featured posts, newsletter form, disclaimer |
| `about.html` | 6,355 | `0AC70B06DA7F1B19F4932AB467EBFF74012182485C3EF266E46518FB6748E535` | Founder profile: Mr. Nishant Sharma, Vision & Mission |
| `blog.html` | 10,030 | `78B19E838A8678E9E1592C7535B20637F69E0C8CEBB7BC2FAD54CA02176AE2DF` | 6 article cards, category filter buttons (non-functional), pagination |
| `contact.html` | 8,769 | `995FB54F02905A0A9C0850C85B13F6556AB1A388E18154071A20CFB8262D7747` | Contact form (JS alert only), `.com` emails, New Delhi HQ |
| `assets/css/style.css` | 22,134 | `E5B251CCB4FB20B56C0EA51ABC4F822169A5489DDA3BF5E25543091F3EE47C0A` | Base stylesheet |

## 2. Observed Issues in Legacy Site
1. **Broken article links:** All 6 cards in `blog.html` and 3 cards in `index.html` point to `blog-single.html`, which does not exist in the repository (HTTP 404).
2. **Metadata discrepancy:** *"Generic vs Brand Name Medicines: What's the Difference?"* appears on `index.html` as `Pharma News`, `May 12, 2026`, `6 min read`, whereas on `blog.html` it appears as `Medicines`, `May 08, 2026`, `5 min read`. Needs owner verification before publishing full article.
3. **Placeholder links:** Footer category links (`Medicines`, `Wellness`, `Health Tips`, `Pharma News`) all point to `#`.
4. **Non-functional forms:** Newsletter forms have no `action`/backend; `contact.html` form only triggers a browser `alert()`.
5. **External images:** Cards and founder photo reference Unsplash URLs directly.

## 3. Redirect & URL Mapping Plan
| Legacy Path | New Destination | HTTP Status | Rationale |
| --- | --- | --- | --- |
| `/index.html` | `/` | 301 | Preserve root equity |
| `/blog.html` | `/resources` | 301 | Educational hub |
| `/about.html` | `/about` | 301 | Preserve founder narrative & mission |
| `/contact.html` | `/contact` | 301 | Preserve contact & demo enquiries |
| `/blog-single.html` | `/resources` (or 410/404) | 301 / 404 | Cannot map 1 broken URL to 6 distinct articles; redirect to `/resources` index or serve helpful 404 until original article bodies are recovered |

## 4. Content Preservation Rules
- Retain Mr. Nishant Sharma's founder profile, vision/mission, and the educational-use medical disclaimer across `/resources` and `/about`.
- **Do not fabricate** missing historical article bodies. Stage the 6 legacy titles as `draft` records in `posts` awaiting owner-supplied source text and editorial review.
- Verify `.com` email addresses (`info@healthcaremall.com`, `nishant@healthcaremall.com`) and New Delhi office details with the owner before production launch.
