# Founder Fundraising Demo Storyboard

## Brief
- **Persona:** Elena Marsh, founder/CEO of Cadence, running a $12M Series A across ~40
  investor conversations with no system. Golden data: metrics, cap table, customer calls,
  deck history, investor call transcripts, email threads.
- **Schema pack:** `gbrain-fundraising` (gbrain-base-v2 + a re-added `meeting` type),
  shipped in this pack and installed by `gbrain-demo create`.

## Killer demos (acceptance tests)
1. **Always-ready data room.** Q: *"An investor wants our latest NRR and cap table."* →
   already assembled with current numbers (NRR 132%, ARR $1.6M, cap table) from
   `data-room/index` + sources.
2. **Investor CRM that runs itself.** Q: *"Where does each investor stand, who's going
   cold?"* → per-investor pipeline state; flags Ben Stern (Lattice) silent ~3 weeks →
   drafts a nudge referencing what he cared about.
3. **Narrative consistency.** Q: *"Is our story consistent across decks; which version
   lands?"* → vertical-logistics is landing (Vertex engaged after deck v2); flags the ARR
   contradiction (deck v2 $2.0M vs latest $1.6M).
4. **Objection pattern detection.** Q: *"Why do investors keep passing?"* → "7 of 9 passed
   on customer concentration" + drafts the proof-point slide.

## Coverage (demo → required pages)
| Demo | Needs | Pages |
|---|---|---|
| 11 | latest numbers assembled | data-room/index, sources/2026-06-metrics, sources/2026-06-cap-table, companies/cadence |
| 12 | per-investor state + a cold one | people/{nadia-okonkwo,ben-stern} (2-layer) + the 7 passed, emails/2026-06-02-lattice-thread, meetings/2026-05-20-lattice-first-call |
| 13 | deck versions + contradiction | sources/2026-04-deck-v1, 2026-05-deck-v2 ($2.0M), 2026-06-deck-v3 ($1.6M), analysis/narrative-what-lands, writing/narrative-current |
| 14 | 7 of 9 same objection + proof | the 9 investor pages (7 concentration), analysis/objection-pattern-concentration, sources/2026-05-customer-call-rivermark |

Planted contradictions: deck v2 "$2.0M ARR" vs latest "$1.6M"; 45% customer concentration
(Rivermark Freight) as the recurring objection. See `STORY-BIBLE.md` (not imported) for
the canonical cast and numbers.
