# investing/bets/ — resolver

**Goes here:** bet resolution logs — the outcome record for a thesis bet, month-bucketed
by resolution date (`YYYY-MM/`). Each carries `bet_id` (→ a thesis key_bet),
`resolved_outcome`, `resolved_at`, and `learned_pattern` (one-sentence takeaway). Type
`bet_resolution_log`. This is how diligence becomes a continuous signal.

**Does NOT go here:** the thesis itself → `investing/theses/`. Raw evidence (the update
that revealed the outcome) → `emails/`.
