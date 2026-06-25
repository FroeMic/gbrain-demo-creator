# Investor Portfolio Demo Storyboard

## Brief
- **Persona:** Dana Reyes, partner at Kestrel Ventures, ~30 portfolio companies, shallow
  context on each. Golden data = update emails, board decks, founder calls (with
  permission), pitch transcripts/decks over time.
- **Scope:** 8 portfolio companies — 6 with demo-bearing depth, 2 breadth.

## Killer demos (acceptance tests)
1. **Portfolio support at scale.** Q: *"I have a Northwind call tomorrow — real state and
   the one question?"* → Agent reconciles upbeat updates vs board deck (enterprise ARR
   flat, CTO gone, ~7mo runway) and hands the one question.
2. **Pattern-matching across the portfolio.** Q: *"Are any companies stuck on the same
   problem?"* → "Northwind, Tide Health, Cobalt all hit the PLG→sales-led GTM wall —
   Meridian solved it" + routes the intro to Sofia Mendez and the playbook.
3. **Deal-flow & diligence loop.** Q: *"Did Lumen do what they said?"* → committed $20k
   MRR by Q2 (pitch) → reaffirmed (March call) → landed $12k (June), tracked as a
   thesis bet → bet_resolution_log.

## Schema (gbrain-investor)
- `person` → `investors/` (Dana) and `people/` (founders). `company` → `companies/`
  (two-layer Compiled-Truth + Timeline). `deal` → `investing/deals/`. `thesis` →
  `investing/theses/`. `bet_resolution_log` → `investing/bets/YYYY-MM/`. Golden data:
  `meeting` → `meetings/`, `email` → `emails/`, board decks & pitches (`source`) →
  `sources/`. Cross-portfolio `analysis`/`note` → `portfolio/`.
- `RESOLVER.md` at root + a `README.md` resolver per directory. Canonical slugs are
  entity IDs; typed links (`founded`, `works_at`, `invested_in`, `supersedes`,
  `relates_to`) connect pages.

## Coverage (demo → required pages)
| Demo | Needs | Pages |
|---|---|---|
| 28 | reconcile update vs real state + one question | companies/northwind-labs (2-layer), emails/2026-05 & 2026-06 northwind-update, sources/2026-06-18-northwind-board-deck, meetings/2026-04-22-northwind-founder-call, meetings/2026-06-26-northwind-call-prep, people/marcus-okafor, people/aisha-brandt, investing/deals/northwind-series-a-memo |
| 29 | 3 stuck + 1 solver + route | companies/{northwind,tide-health,cobalt-systems} (stuck), companies/meridian-retail (solved), people/sofia-mendez, portfolio/gtm-wall-pattern, portfolio/plg-to-sales-led-playbook |
| 30 | commitment → reaffirm → actual | sources/2025-09-lumen-pitch, meetings/2026-03-12-lumen-founder-call, emails/2026-06-10-lumen-update, investing/theses/lumen-seed-thesis (key_bets), investing/bets/2026-06/lumen-mrr-q2, companies/lumen-analytics (2-layer) |
| breadth | portfolio realism | companies/{pearl-logistics,vela-robotics,quill} + sources/2026-q2-pearl-board-deck |

Planted contradictions: Northwind June update "no major risks" ↔ board deck (flat ARR,
CTO gone, 7mo runway). Lumen pitch/call "$20k, on track" ↔ June actual $12k.

See `STORY-BIBLE.md` (not imported) for the canonical cast, timeline, and numbers.
