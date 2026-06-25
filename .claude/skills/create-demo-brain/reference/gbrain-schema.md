# GBrain schema cheat-sheet

Quick reference for `create-demo-brain`. Source of truth is the gbrain repo's
`src/core/schema-pack/base/*.yaml` and `docs/GBRAIN_RECOMMENDED_SCHEMA.md`
(linked from the project `llms.txt`). Verify against the installed version — packs
evolve.

## Shipped schema packs

Find them on this machine:

```bash
find "$HOME" -path '*/schema-pack/base/*.yaml' 2>/dev/null | sort -u
```

Typical set:

| Pack | Use it for |
|---|---|
| `gbrain-base` | Original 24-type taxonomy. Base of the `extends` chain. |
| `gbrain-base-v2` | **Default.** 14 canonical types + `note` catch-all (DRY/MECE). |
| `gbrain-recommended` | Curated general-purpose starting point. |
| `gbrain-investor` | Investor/VC lens: `deal`, `thesis`, `bet_resolution_log` + `deal_success`/`founder_evaluation`/`market_call` calibration; files under `investing/`, `investors/`. |
| `gbrain-creator` | Creator/media lens. |
| `gbrain-engineer` | Engineering lens. |
| `gbrain-everything` | Kitchen-sink superset. |

Read a pack's `page_types`, `link_types`, `filing_rules`, `calibration_domains` before
choosing. To init a brain on a non-default pack (sidecar can't, so do it manually):

```bash
HOME_DIR="$HOME/.gbrain-demos/brains/<name>"
GBRAIN_HOME="$HOME_DIR" gbrain init --pglite --non-interactive \
  --schema-pack gbrain-investor \
  --embedding-model zeroentropyai:zembed-1 --embedding-dimensions 1280
GBRAIN_HOME="$HOME_DIR" gbrain import "$HOME_DIR/repo" --no-embed
GBRAIN_HOME="$HOME_DIR" gbrain embed --stale
GBRAIN_HOME="$HOME_DIR" gbrain extract links --source db
GBRAIN_HOME="$HOME_DIR" gbrain extract timeline --source db
```

(`--schema-pack` is a real `gbrain init` flag; default is `gbrain-base`/`-v2`.)

## The canonical operating model (3 principles → 4 primitives)

`GBRAIN_RECOMMENDED_SCHEMA.md` says GBrain works because of three founding principles,
backed by four database primitives. Shape demo data to demonstrate them.

**Three founding principles**
1. **MECE directories** — one domain per directory, one file per entity, no dup pages.
   Governed by a master `RESOLVER.md` + a `README.md` resolver per directory. Unfiled →
   `inbox/` (a signal the schema must grow). MECE is about directories, not reality:
   facets surface via typed cross-links, not duplicate pages.
2. **Compiled Truth + Timeline** — every entity page is two-layer (synthesis above `---`,
   append-only evidence below). Precomputed synthesis is the edge over RAG.
3. **Enrichment on every signal** — every signal updates the touched entity's page. In a
   static demo, pre-shape the data as if enrichment already ran.

**Four database primitives → file-layer mapping**

| Primitive | What it is | File-layer expression |
|---|---|---|
| Entity registry | canonical IDs + aliases | canonical slug = filename; `aliases:` frontmatter |
| Event ledger | immutable, provenance'd events | the Timeline (below `---`); `.raw/` sidecars |
| Fact store | structured claims w/ provenance + confidence | frontmatter fields + Facts tables; contradictions = two facts, different source |
| Relationship graph | typed edges between entities | wikilinks / path refs → `extract links` |

**Operational discipline the demo should imply** (runtime in the real product, baked into
the data for a demo): search the brain before answering; corrections are the
highest-value writes; keep synthesis (above the line) separate from evidence
(below the line + `sources/` + `.raw/`).

## Canonical directory structure & resolvers

```
brain/
├── RESOLVER.md     — master filing decision tree (agent reads BEFORE creating a page)
├── schema.md       — page conventions, templates, workflows
├── index.md        — content catalog, one-line summaries
├── log.md          — chronological ingest/update record
├── people/         — one page per human   (+ README.md resolver, .raw/ sidecars)
├── companies/      — one page per org      (+ README.md, .raw/)
├── deals/          — transactions w/ terms (+ README.md)
├── meetings/       — specific events w/ transcripts
├── projects/       — actively being built (has repo/spec/team)
├── concepts/       — teachable mental models
├── sources/        — bulk raw imports / snapshots
├── inbox/          — unsorted captures (temporary; a schema-evolution signal)
└── archive/        — dead/historical pages
```

Every directory ships a `README.md` resolver answering: **what goes here** (positive
test) and **what does NOT** (the distinction from neighboring dirs). Adapt the domain
dirs to the use case — the invariant is: one dir per domain, one file per entity, a
resolver per dir, and `RESOLVER.md` as the master tree.

## Entity identity, slugs, dedup

- **Canonical slug = identity.** People `first-last`, companies `company-name`, all
  lowercase, hyphens. Collisions disambiguate: `david-liu-crustdata`,
  `david-liu-meta`. The filename IS the ID; every reference/`.raw/` sidecar uses it.
- **`aliases:`** captures all name variants (nicknames, maiden names, emails, social
  handles, transcript misspellings). A new variant for a known entity → add to aliases,
  do NOT create a new page.
- **Dedup before create:** search existing pages by name (exact + fuzzy), grep aliases,
  check `.raw/` for matching emails/handles. Match → update; no match → create.

## Key disambiguation rules

- **Concept vs. Idea:** teachable framework → concept; something to build → idea.
- **Idea vs. Project:** anyone working on it? yes → project, no → idea.
- **Person vs. Company:** about the human → people/; about the org → companies/ (both
  link to each other).
- **Sources vs. `.raw/`:** per-entity enrichment data → `.raw/` sidecar; bulk multi-entity
  imports → `sources/`.
- Nothing fits → `inbox/` + flag it.

## Canonical page types — gbrain-base-v2 (15)

`person`, `company`, `media`, `tweet`, `social-digest`, `analysis`, `atom`, `concept`,
`source`, `deal`, `email`, `slack`, `writing`, `project`, `note` (catch-all).

Type is detected from the **directory path prefix** (and frontmatter `type:`). Match your
folders to the canonical prefixes so types land correctly, e.g.:

| Type | Path prefixes (examples) |
|---|---|
| person | `people/`, `person/` (aliases incl. `founder`, `partner`) |
| company | `companies/`, `products/`, `orgs/` (subtypes company/product/org) |
| deal | `deals/` (aliases `investment`, `term-sheet`) |
| email | `emails/` |
| project | `projects/` |
| media | `articles/`, `essays/`, `books/`, `podcasts/`, `videos/`, `blog/` |
| source | `sources/` (aliases `transcript`, `ref`) |
| note | `notes/` (catch-all: anything unmapped → `note` + `legacy_type`) |

Non-canonical `type:` strings (e.g. `board_deck`, `founder_call`) are stored verbatim —
searchable, but they get no subtype routing, no expert routing, no calibration. Prefer a
canonical type (or a pack that defines the type) over inventing one.

## Canonical link types (gbrain-base-v2)

`partner_of`, `relates_to`, `mentions`, `discusses`, `founded`/`founded_by`,
`works_at`/`employs`, `invested_in`/`investor_of`, `sourced_from`, `derived_from`,
`supersedes`, `redirects_to`, `attended`/`attended_by`, `authored`/`authored_by`,
`attributed_to`.

`gbrain extract links --source db` mines links from page references. Reference targets by
slug/path (wikilink or inline path) so edges resolve.

## Two-layer page shape (the killer-demo format)

From `GBRAIN_RECOMMENDED_SCHEMA.md`. Use for entity pages ("live brain per X").

```markdown
---
type: company
title: Northwind Labs
---

# Northwind Labs

One-paragraph executive summary — if you read only this, you know the state of play.

## State
- key: value structured fields (ARR, runway, stage…)

## Open Threads
- active questions/risks (REMOVED when resolved → moved to Timeline)

## See Also
- [[people/marcus-okafor]] · [[deals/northwind-series-a]]

---

## Timeline
(append-only, reverse-chronological; never rewritten)

### 2026-06-18 — Q2 board deck
Enterprise ARR flat at $480k; runway ~7 months; CTO departed in May.

### 2026-06-03 — June investor update
"No major risks to flag." (Contradicts the board deck — note the gap.)
```

- **Above `---` = Compiled Truth** (always current; rewrite on new info).
- **Below `---` = Timeline** (append-only evidence log).
- "Current state?" → read above. "What happened?" → read below.
- Event pages (single calls, emails, pitches) can stay single-layer; their content
  becomes Timeline entries on the entity pages they touch.

## Facts tables

For quantitative claims the demo cites:

```markdown
| metric | value | unit | period | source |
|---|---:|---|---|---|
| enterprise_arr | 480000 | usd | 2026-06 | board-decks/2026-q2-northwind-board-deck |
```

Keep a number identical everywhere it appears.

## Pack file format (demo pack, this repo)

```
demo-packs/<name>/
  demo.yaml          # name, title, description, suggested_questions[]
  storyboard.md      # brief + schema notes + the killer-demo flow
  corpus/            # the markdown pages, filed under type-matching dirs
    people/  companies/  deals/  emails/  ...
```

`demo.yaml`:

```yaml
name: <name>
title: <human title>
description: <one line>
suggested_questions:
  - <literal killer-demo question 1>
  - <literal killer-demo question 2>
```
