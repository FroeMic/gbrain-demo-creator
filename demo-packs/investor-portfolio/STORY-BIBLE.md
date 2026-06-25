# Story Bible — investor-portfolio (scratch, NOT imported)

Single source of truth for cast, timeline, and canonical numbers. Every corpus page must
match these. All names fictional. Today = 2026-06-25.

## Fund & persona
- **Kestrel Ventures** — early-stage fund, ~30 portfolio companies.
- **Dana Reyes** — partner at Kestrel, the brain's user. Slug `investors/dana-reyes`.

## Companies & founders (8)
| Company (slug) | Sector / stage | Founder (slug) | Role |
|---|---|---|---|
| northwind-labs | Dev tools / Series A | marcus-okafor (CEO); aisha-brandt (CTO, left May 2026) | demo 28 + GTM-wall #1 |
| lumen-analytics | Analytics / Seed | priya-anand (CEO) | demo 30 (diligence) |
| tide-health | Healthtech / Seed | lena-petrov (CEO) | GTM-wall #2 |
| cobalt-systems | Security / Series A | raj-malhotra (CEO) | GTM-wall #3 |
| meridian-retail | Retail SaaS / Series B | sofia-mendez (CEO) | solved the wall |
| pearl-logistics | Logistics / Series A | — | healthy contrast |
| vela-robotics | Robotics / Series B | — | breadth (capital-intensive) |
| quill | SMB fintech / Seed | — | breadth (quiet grower) |

## Canonical numbers
**Northwind Labs** — Series A $9.0M (2024-11, Kestrel led). Self-serve signups: 8,400
(May) → 9,100 (Jun). Free→paid ~1.8% (flat). Enterprise ARR $470k (Mar) → $480k (Jun) =
FLAT. New signed enterprise deals in Q2: 0 (pipeline = unsigned trials/LOIs). Burn
$310k/mo, rising. Runway ~7 months. CTO Aisha Brandt departed May 2026 (not in any
update). Upcoming founder call 2026-06-26. 2024 pitch promised six-figure enterprise
conversion within 12–18 months (now overdue).

**Lumen Analytics** — Seed $3.0M (2025-09). Pitch committed **$20k MRR by end of Q2
2026** (enterprise-lite tier). 2026-03-12 call: reaffirmed "on track, maybe a little
ahead." 2026-06-10 update: actual MRR **$12k** (40% miss); NRR 118%; logo churn ~0.
Bet resolution: outcome = missed; learned_pattern = forward MRR guidance ran ~40% hot.

**Tide Health** — 4,200 active clinicians, 0 enterprise contracts.
**Cobalt Systems** — self-serve MRR ~$38k, plateaued 2 quarters; 1 enterprise contract.
**Meridian Retail** — enterprise ARR $1.8M (2025-09) → $6.2M (2026-06); broke the wall ~9
months ago.
**Pearl Logistics** — enterprise ARR $3.1M (+14% QoQ); burn $180k; runway ~20 months; 4
new logos in Q2.
**Vela Robotics** — strong revenue but capital-intensive; runway ~10 months; raising a
bridge.
**Quill** — steady SMB growth; no concerns.

## The GTM wall (demo 29)
"PLG-to-sales-led wall": strong self-serve adoption that plateaus at converting into
signed enterprise contracts with an economic buyer. **Stuck: Northwind, Tide, Cobalt.**
**Solved: Meridian** — hired a sales-led GTM leader, built a champion→economic-buyer
motion, packaged a real enterprise tier (SSO, audit logs, SLAs). Route intro to Sofia
Mendez + share the playbook.

## The one question (demo 28, Northwind)
"Is the enterprise pipeline real signed revenue or just trials — and what is real runway
after backfilling the CTO?"

## Schema / filing (gbrain-investor)
- investors/dana-reyes (person) · people/<founder> (person) · companies/<co> (company,
  two-layer) · investing/deals/<co>-<round>-memo (deal) ·
  investing/theses/lumen-seed-thesis (thesis, key_bets) ·
  investing/bets/2026-06/lumen-mrr-q2 (bet_resolution_log) ·
  meetings/<date>-<co>-founder-call (meeting) · emails/<date>-<co>-update (email) ·
  sources/<date>-<co>-board-deck | pitch (source) · portfolio/<pattern|playbook>
  (analysis/note).
- RESOLVER.md at corpus root; README.md resolver in each directory.
- Slugs are identities; two-layer Compiled-Truth+Timeline on company pages.
