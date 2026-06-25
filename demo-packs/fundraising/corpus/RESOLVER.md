# RESOLVER — master filing decision tree

Read before creating any page. One primary home per entity; one file per entity. When
nothing fits, file in `inbox/` and flag it.

1. A **human** (investor, the founder, an operator)? → `people/`
2. An **organization** (our company, or an investor's fund)? → `companies/`
3. The **round itself** (terms, target, status)? → `deals/`
4. A **signal/event** that touched the raise?
   - An investor call / pitch session (event with a transcript) → `meetings/`
   - An investor email thread / update → `emails/`
   - A raw artifact (pitch deck, metrics export, cap table, customer-call transcript) →
     `sources/`
5. The **evolving pitch narrative** (prose story)? → `writing/`
6. **Cross-cutting intelligence** (objection patterns, what's landing)? → `analysis/`
7. The **always-ready data room** index? → `data-room/`

Identity: the filename is the entity's canonical slug (`people/first-last`,
`companies/name`). Reference other pages by that slug so links resolve. New name variant
for a known entity → add to its `aliases:`, don't make a second page.
