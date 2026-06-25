---
name: create-demo-brain
version: 1.0.0
description: Author a new GBrain demo brain end-to-end — interview the use case, reuse an existing schema pack, design a schema, work backward from the killer demos to the data the brain must contain, then generate realistic interlinked data (optionally with subagents) and build + verify the brain with the gbrain-demo sidecar.
allowed-tools:
  - Bash
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - WebFetch
  - AskUserQuestion
  - Agent
  - TaskCreate
  - TaskUpdate
triggers:
  - create demo brain
  - new demo brain
  - set up a demo brain
  - author a demo pack
  - build a gbrain demo
---

# create-demo-brain

Build a convincing GBrain demo brain for a specific use case. A demo brain is only
as good as (1) how well its data answers the customer's *killer demo* questions and
(2) how faithfully it uses GBrain's real schema instead of ad-hoc markdown. This skill
walks the full path from "here's the use case" to a switched, verified brain.

## This is collaborative — confirm key decisions, don't barrel ahead

A demo brain encodes a lot of opinionated choices (cast, schema, the planted
contradictions, the numbers). Getting them wrong is expensive to unwind after the corpus
is written. So **stop at the decision checkpoints below and confirm with the user before
doing the expensive/hard-to-reverse work.** At each checkpoint, present a concrete
*recommendation with 2-4 options* (use AskUserQuestion) — not an open-ended "what do you
want?". State your default and reasoning, let the user redirect, then proceed.

The mandatory checkpoints (details in-phase):
1. **After Phase 1** — the brief: persona, the killer demos as Q→payoff, scope, and the
   fictional cast direction.
2. **After Phase 2** — the schema-pack choice, *and* any change to the sidecar/tooling it
   implies (e.g. adding `--schema-pack`). Never modify the user's tooling without an OK.
3. **After Phase 4 (before authoring)** — the data plan / story bible: the entity list,
   the planted contradictions, and the canonical numbers.
4. **Phase 5** — whether to fan out to subagents.

Between checkpoints, keep moving without nagging. Don't ask about things you can infer or
that have an obvious default — ask about the things that actually change the outcome.

## What this repo gives you (mechanics)

This repo is the `gbrain-demo` sidecar. A **demo pack** = `demo.yaml` + `storyboard.md`
+ `corpus/*.md`, which `create` turns into a local PGLite **demo brain** under
`~/.gbrain-demos`. Key commands (run from repo root):

```bash
./bin/gbrain-demo list                          # packs, brains, active brain
./bin/gbrain-demo create <pack> [--name N] [--force] [--no-embeddings]
./bin/gbrain-demo switch <brain>                # repoint Claude's gbrain-demo MCP
./bin/gbrain-demo pack <brain> --name <pack>    # export an edited brain back to a pack
```

- Embeddings: `create` uses ZeroEntropy by default via `.env` (`ZEROENTROPY_API_KEY`),
  falling back to OpenAI. Pass `--no-embeddings` for keyword-only.
- **Known gap:** the sidecar's `init_brain()` does NOT pass `--schema-pack`, so it
  always defaults to `gbrain-base-v2`. To use another pack (e.g. `gbrain-investor`)
  you must either init the brain manually (see Phase 2) or extend the script.
- It never touches the real `~/.gbrain`.

Do NOT skip the schema work and just write pretty markdown. The status-loop reference
pack uses free-form types; that's the *minimum* bar, not the target. See
`reference/gbrain-schema.md` for the canonical taxonomy, the two-layer page format, and
the list of shipped schema packs.

## Build the demo the way GBrain is meant to work (canonical model)

A demo brain should *demonstrate GBrain's actual operating model*, not just be a folder
of markdown that happens to be searchable. The canonical model
(`docs/GBRAIN_RECOMMENDED_SCHEMA.md`, linked from the project `llms.txt`) rests on three
founding principles — honor all three:

1. **Every fact has one primary home (MECE directories).** One directory per knowledge
   domain, one file per entity, no duplicate pages. Filing is governed by a master
   `RESOLVER.md` decision tree plus a `README.md` resolver in each directory (what goes
   here / what does NOT). When nothing fits, it goes in `inbox/` — a signal the schema
   must evolve. MECE applies to *directories*, not reality: a person's many facets are
   surfaced via typed cross-links, not duplicate pages.
2. **Compiled Truth + Timeline (two-layer pages).** Above a `---` rule: always-current
   synthesis (exec summary, State, Open Threads, See Also). Below: append-only,
   reverse-chronological evidence. "Current state?" → read above. "What happened?" → read
   below. This precomputed synthesis is GBrain's edge over plain RAG — lean on it.
3. **Enrichment fires on every signal.** Every signal that touches an entity updates its
   page. In a static demo you can't run live enrichment, but you *shape the data as if it
   had been enriched*: the entity page's Compiled Truth already reconciles every update,
   call, and deck in its Timeline.

These map onto GBrain's **four database primitives** — entity registry (canonical IDs +
aliases), event ledger (the Timeline), fact store (frontmatter + Facts tables, with
provenance), relationship graph (typed links). Practically, that means:

- **Canonical slugs are identities.** `people/first-last.md`, `companies/name.md`. Every
  cross-reference, link, and `.raw/` sidecar uses that exact slug. Disambiguate
  collisions (`david-liu-crustdata`). One file per entity — search before you create a
  second page for the same person/company.
- **`aliases:` frontmatter** captures every name variant a source might use (nicknames,
  emails, handles, transcript misspellings) so signals resolve to one page.
- **Frontmatter = queryable facts.** Anything the demo will filter or cite (role, stage,
  ARR, score, tags) goes in YAML frontmatter / Facts tables, not buried in prose.
- **Keep synthesis separate from evidence.** Above the line is a generated view; below
  the line and `.raw/`/`sources/` are the immutable records it was generated from.

See `reference/gbrain-schema.md` for the canonical directory structure, the four
primitives → file-layer mapping, the slug/alias/dedup rules, and the disambiguation
decision rules.

---

## Phase 0 — Track the work

Create a todo list (TaskCreate) with one item per phase below, mark each `in_progress`
when you start and `completed` when done. This is a multi-step authoring job.

## Phase 1 — Understand the use case from the USER's side

Goal: be able to state, in one paragraph, *who the persona is, what loop they run, and
what "magic" moment the demo must produce.* Don't start writing data until you can.

Read whatever the user gave you, then pin down (ask with AskUserQuestion only what you
genuinely cannot infer — prefer sensible defaults and state them):

- **Persona & context** — who is the user in the demo, and what's their day-to-day pain?
  (e.g. "investor with 30 portfolio companies, shallow context on each.")
- **Killer demos** — the 1-3 specific "wow" interactions. Write each as the literal
  question the user will type and the payoff the agent should produce. These are your
  acceptance tests for the whole brain.
- **Golden data** — what real-world inputs feed this brain? (update emails, board decks,
  call transcripts, pitches, Slack…). This tells you the *page types* you need.
- **Scope** — how many entities feel realistic without being a slog? (Tip: render depth
  on 4-8 hero entities + breadth via mentions; you don't need all 30.)

Output of this phase: a short **brief** (persona, 1-3 killer demos as Q→payoff, golden
data list, scope). Put it at the top of the pack's `storyboard.md` as you go.

> ✋ **Checkpoint 1 — confirm the brief.** Show the persona, the killer demos as
> literal Q→payoff, the proposed scope (N hero entities + breadth), and the fictional
> cast direction (fund/company/founder naming). Get an OK or corrections before any
> schema or data work. Use AskUserQuestion with a recommended default.

## Phase 2 — Check for an existing schema pack (reuse before inventing)

GBrain ships several schema packs. Reusing one gives you canonical page types, link
types, filing rules, and (for some) calibration/take machinery — i.e. the stuff that
makes a demo show GBrain's actual differentiator, not just retrieval.

List what's installed on this machine:

```bash
find "$HOME" -path '*/schema-pack/base/*.yaml' 2>/dev/null | sort -u
# typically: gbrain-base, gbrain-base-v2, gbrain-recommended, gbrain-creator,
#            gbrain-engineer, gbrain-investor, gbrain-everything
```

Read the 1-2 candidates whose persona matches and skim their `page_types`,
`link_types`, `filing_rules`, and any `calibration_domains`. Map each killer demo onto
pack primitives. Example: an investor diligence-loop demo ("did the founder do what they
said?") maps cleanly onto `gbrain-investor`'s `thesis` → `bet_resolution_log` +
`market_call` calibration — far stronger than a free-form `pitch`/`update` type.

Decide and tell the user:
- **Reuse a pack** (best when one fits): plan to init with `--schema-pack <name>`. Since
  the sidecar can't pass it, either (a) `GBRAIN_HOME=~/.gbrain-demos/brains/<name>
  gbrain init --pglite --non-interactive --schema-pack <name> ...` then `gbrain import`
  manually, or (b) add a `--schema-pack` pass-through to `bin/gbrain-demo` first.
- **Extend a pack** when 80% fits — borrow types, add 1-2 new ones.
- **Free-form on `gbrain-base-v2`** only when nothing fits or the demo is pure retrieval.
  Then still map your types onto canonical ones where possible (`person`, `company`,
  `deal`, `email`, `project`, `note`) so paths and aliases line up.

> ✋ **Checkpoint 2 — confirm the schema pack + tooling impact.** Present the recommended
> pack and how each killer demo maps onto its primitives. If reuse implies a change to
> the sidecar or any tooling the user owns (e.g. adding a `--schema-pack` pass-through to
> `bin/gbrain-demo`, or a manual init), **call that out and get explicit approval before
> writing code** — do not modify the user's tooling unprompted. Offer the alternative
> (manual one-off init) so they can choose. Use AskUserQuestion.

## Phase 3 — Propose the schema (general design)

Write the schema down before generating data. Cover:

- **Page types** you'll use (canonical names from the chosen pack + any additions) and
  the **directory prefixes** they file under (paths drive type detection — see the
  cheat-sheet). Keep it MECE: one primary home per entity, one file per entity.
- **The filing resolvers.** Plan a top-level `RESOLVER.md` (the decision tree the agent
  walks before creating any page) and a one-paragraph `README.md` resolver in each
  corpus directory (what goes here / what does NOT, vs. neighboring dirs). Include these
  in the corpus — they are how GBrain guarantees MECE filing, and a demo that has them
  looks like a real brain.
- **Canonical identity.** Decide the slug convention (`people/first-last`,
  `companies/name`) — the filename *is* the entity ID. Plan `aliases:` for any entity a
  source might name differently.
- **Link types** between entities (`invested_in`, `founded`, `works_at`, `supersedes`,
  `relates_to`, …) — these power graph traversal and the "agent already knows the
  connections" effect. Use real wikilinks/path refs (the canonical slug) so
  `extract links` picks them up.
- **The two-layer page shape** for entity pages: Compiled Truth above a `---` rule
  (always-current synthesis + State + Open Threads + See Also), Timeline below
  (append-only, reverse-chronological evidence). This *is* the "walk in already knowing
  the real state" magic — use it for any "live brain per X" demo.
- **Facts in frontmatter + Facts tables** for anything the demo filters or cites (role,
  stage, MRR, runway, ARR…) — these are the fact-store layer; don't bury them in prose.

Record this as a short "Schema" section in `storyboard.md`.

## Phase 4 — Work backward from the killer demos to required data

For each killer demo, trace the answer the agent must give and list every page that must
exist for that answer to be *derivable from the corpus* (not from the model's
imagination). Build a coverage table:

| Killer demo | Agent's answer needs… | Pages required |
|---|---|---|
| "Brief me before the call" | reconcile upbeat update vs real state | company page (2-layer), 2 updates, board deck, last call note |
| "Who hit the same wall?" | 3 companies w/ same problem + 1 solver | 3 company pages w/ shared signal, 1 solver page, a pattern page, a playbook |
| "Did they do what they said?" | commitment → reaffirm → actual | pitch (commitment), mid call (reaffirm), update (actual), entity page tying it together |

Rules that make demos land:
- **Plant the contradiction.** The payoff usually comes from the brain knowing something
  the surface data hides (update says "no risks"; board deck says runway 7 months). Put
  both in, in different pages.
- **Make numbers consistent across pages** — a fact cited in 3 places must match. List
  the canonical numbers in a "story bible" before authoring (Phase 5).
- **Seed the cross-links** the demo's "connection" moment relies on.
- Breadth via mention, depth via the hero entities only.

> ✋ **Checkpoint 3 — confirm the data plan before authoring.** This is the most important
> gate: once the corpus is written, changing the cast or numbers is costly. Show the
> entity list (companies + people with their fictional names), the planted contradiction
> for each demo, and the canonical numbers table. Get an OK or edits before Phase 5.

## Phase 5 — Plan & generate realistic data (subagents optional)

First write a **story bible** (a scratch doc, not a corpus page): cast list with fixed
fictional names, the timeline of events with absolute dates, the canonical numbers, and
the schema/paths from Phases 3-4. This is the shared source of truth that keeps parallel
authoring consistent. **All names/companies/funds must be fictional placeholders.**

Then generate the corpus. Two modes:

- **Inline (default, <~25 pages):** author the pages yourself in one pass. Faster and
  keeps numbers consistent without coordination overhead.
- **Subagents (only if the user asks, or the corpus is large/parallelizable):** spawn
  `general-purpose` agents, each owning one hero entity's page-set, **all handed the same
  story bible verbatim** so names, dates, and numbers stay aligned. Give each a tight
  brief: which pages, which type/path, the two-layer shape, the facts it must include,
  and the cross-links it must emit. Then do a **reconciliation pass yourself**: verify
  numbers match across pages, links resolve, and each killer demo is answerable. Never
  let subagents invent their own numbers for shared facts.

Authoring conventions (see `reference/gbrain-schema.md` for templates):
- YAML frontmatter: `type`, `title`, dates, entity pointers (`company:`, `participants:`),
  and `aliases:` for any entity named differently across sources.
- **One file per entity, canonical slug = identity.** Before adding a page, check no page
  for that entity already exists (search by name/alias); update rather than duplicate.
- File under the directory prefix that matches the type; ship a `README.md` resolver per
  directory and a top-level `RESOLVER.md`.
- Two-layer shape for entity pages (Compiled Truth reconciles the Timeline below);
  single-layer is fine for event pages (calls, emails) — they become Timeline entries on
  the entity pages they touch.
- Reference other pages by their canonical slug/path so links extract.
- Optional realism: drop a `.raw/` sidecar (e.g. the raw "email" or "transcript") next to
  an entity to model provenance/event-ledger inputs.

## Phase 6 — Build, switch, verify

```bash
./bin/gbrain-demo setup                 # idempotent; ensures MCP + .env-aware wrapper
./bin/gbrain-demo create <pack> [--force]
./bin/gbrain-demo switch <pack>
```

Then **verify against the killer demos** — this is the real acceptance test:

```bash
H="$HOME/.gbrain-demos/current"
GBRAIN_HOME="$H" gbrain stats                         # pages > 0, embedded, links > 0
GBRAIN_HOME="$H" gbrain search "<phrase from demo 1>" # right pages rank top?
GBRAIN_HOME="$H" gbrain query  "<the literal killer-demo question>"
```

For each killer demo, confirm the needed pages surface and the contradiction/connection
is present in the results. If a demo can't be answered from retrieval, the corpus is
missing a page — go back to Phase 4, don't paper over it in the script.

Finish by telling the user: the pack path, what's in the brain (page/link counts),
which schema decision you made and why, that they must restart the Claude session for
the MCP switch to take effect, and the best opening line to run the demo.

## Anti-patterns (learned the hard way)

- Free-form types when a matching pack exists (`gbrain-investor` etc.) — you lose typed
  links, filing, and calibration, and the demo becomes "RAG with extra steps."
- Single-layer pages for "live brain per X" demos — you lose the Compiled-Truth payoff.
- No `RESOLVER.md` / per-directory `README.md` resolvers — the brain has no MECE filing
  discipline and doesn't look like a real GBrain.
- Duplicate pages for one entity, or inconsistent slugs / missing `aliases:` — breaks the
  entity-registry model (split-brain pages).
- Facts buried in prose instead of frontmatter/Facts tables — not queryable, no
  fact-store layer.
- Numbers that disagree across pages — instantly breaks trust in a live demo.
- Inventing data that the killer demo doesn't need — bloat without payoff.
- Letting subagents free-run without a shared story bible — names and numbers drift.
