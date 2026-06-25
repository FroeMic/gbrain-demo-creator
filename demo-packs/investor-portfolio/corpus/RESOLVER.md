# RESOLVER — master filing decision tree

Read this before creating any page. One primary home per entity; one file per entity.
When two homes seem to fit, the page goes where its *primary identity* lives and links to
the rest. When nothing fits, file in `inbox/` and flag it.

1. Is it a **human**?
   - An investor / Kestrel person → `investors/`
   - A founder, operator, or other external person → `people/`
2. Is it an **organization** (portfolio company or prospect)? → `companies/`
   (one page per company; the Compiled-Truth + Timeline lives here).
3. Is it an **investment artifact**?
   - An investment memo / decision on a company → `investing/deals/`
   - An investment **thesis** (thesis_text + key_bets) → `investing/theses/`
   - A **resolution** of a thesis bet (did it play out?) → `investing/bets/YYYY-MM/`
4. Is it a **signal/event** that touched a company?
   - A founder call / board meeting (event with a transcript) → `meetings/`
   - An investor update / email thread → `emails/`
   - A raw artifact (board deck, pitch deck, pitch transcript, snapshot) → `sources/`
5. Is it **cross-portfolio intelligence** (a pattern, a reusable playbook)? → `portfolio/`

Identity rules: the filename is the entity's canonical slug (`people/first-last`,
`companies/name`). Reference other pages by that slug so links resolve. If a source uses
a different name for a known entity, add it to that page's `aliases:` — do not create a
second page.
