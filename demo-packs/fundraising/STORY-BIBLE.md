# Story Bible — fundraising (scratch, NOT imported)

Single source of truth for cast, timeline, and canonical numbers. Every corpus page must
match. All names fictional. Today = 2026-06-25. Schema pack = gbrain-fundraising
(base-v2 + meeting).

## Company & founder
- **Cadence** (`companies/cadence`) — AI-native ops/workflow automation, pivoting to a
  logistics vertical. Raising **Series A, target $12M**.
- **Elena Marsh** (`people/elena-marsh`) — founder & CEO, the brain's user.

## Canonical numbers (latest = source of truth, 2026-06)
- ARR **$1.6M** · NRR **132%** · **28** logos · burn **$420k/mo** · runway **9 months**.
- **Customer concentration: top customer (Rivermark Freight) = 45% of revenue.** ← the
  recurring objection.
- Cap table: founders **62%**, seed investors **23%**, ESOP **15%**.

## Decks (narrative drift)
- **deck v1** (2026-04): "horizontal workflow automation for everyone."
- **deck v2** (2026-05): "logistics ops automation" (vertical). **Claims $2.0M ARR** ←
  CONTRADICTS latest $1.6M. This is the planted narrative inconsistency. Vertex engaged
  after v2 → vertical-logistics is the version that lands.
- **deck v3** (2026-06): "AI-native ops platform." Latest ARR $1.6M. Some investors found
  the AI-native framing confusing.

## Investor pipeline (9)
Passed, all citing **customer concentration** (7):
1. Tom Reagan — Harbor Capital
2. Greg Tanaka — Foundry Lane
3. Devesh Rao — Ironwood Capital
4. Aileen Brooks — Summit Peak Ventures
5. Hannah Weiss — Cedar Ridge Partners
6. Omar Haddad — Vance Capital
7. Karen Doyle — Trellis Ventures

Active (2):
8. **Nadia Okonkwo — Vertex Partners** — HOT; engaged after deck v2; term sheet expected;
   potential lead. Next step: partner meeting follow-up.
9. **Ben Stern — Lattice Capital** — was warm after first call; **silent ~3 weeks → COLD**;
   needs a nudge referencing what he cared about (wanted to see logo diversification).

→ "7 of 9 passed on customer concentration" (demo 14). Ben going cold (demo 12).

## Killer demos
- 11 data room: investor asks for X → already assembled w/ latest numbers (`data-room/index`).
- 12 CRM: per-investor state; flag Ben cold; draft nudge.
- 13 narrative: vertical-logistics lands; flag deck v2 $2.0M vs latest $1.6M contradiction.
- 14 objection: 7 of 9 concentration; draft the proof-point slide.

## Schema / filing (gbrain-fundraising = base-v2 + meeting)
people/ (investors + founder, person) · companies/ (cadence + funds, company) · deals/
(the round) · meetings/ (investor calls, meeting) · emails/ (threads) · sources/ (decks,
metrics, cap table, customer call) · writing/ (current narrative) · analysis/ (objection
+ narrative analyses) · data-room/ (index). RESOLVER.md + per-dir README resolvers.
Two-layer Compiled-Truth+Timeline on cadence + the 2 active investors.
