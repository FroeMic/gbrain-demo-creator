# Minimal Spec: GBrain Demo Creator Sidecar

## Context

Felix should be able to create, edit, save, and switch between local GBrain demo brains on his laptop without changing GBrain core first. This repo should ship a small sidecar command, `gbrain-demo`, that orchestrates the already-installed `gbrain` CLI.

The first version is intentionally local-only. No hosted Supabase, no R2, no remote MCP, no multi-user auth. The goal is to prove the workflow on Felix's laptop.

## User Model

Felix has:

- normal GBrain installed globally
- Claude Code installed locally
- one real brain
- several local demo brains

Example local state:

```text
~/.gbrain/                              # Felix real brain, untouched
~/.gbrain-demos/brains/status-loop/     # demo brain instance
~/.gbrain-demos/brains/crm-working/     # editable demo brain instance
~/.gbrain-demos/packs/status-loop/      # reusable demo pack
~/.gbrain-demos/current                 # symlink to active brain instance
```

## Product Contract

Demo pack:

- reusable seed/template
- lives in this repo or under `~/.gbrain-demos/packs`
- contains markdown corpus and simple metadata

Demo brain:

- local editable GBrain instance
- has its own `GBRAIN_HOME`
- is created from a pack or empty
- can be switched into Claude
- can be exported back into a pack

Claude switch:

- Claude should have one stable MCP entry
- switching changes what that entry points at
- Felix should not edit Claude config by hand

## MVP Commands

### `gbrain-demo setup`

Purpose: one-time local setup.

Behavior:

1. Verify `gbrain` exists on PATH.
2. Verify `claude` exists on PATH, or print a clear manual instruction.
3. Create:

```text
~/.gbrain-demos/
~/.gbrain-demos/brains/
~/.gbrain-demos/packs/
~/.gbrain-demos/bin/
```

4. Write executable wrapper:

```text
~/.gbrain-demos/bin/gbrain-demo-serve
```

Wrapper behavior:

```bash
#!/usr/bin/env bash
set -euo pipefail
exec env GBRAIN_HOME="$HOME/.gbrain-demos/current" gbrain serve
```

5. Install or refresh Claude MCP entry:

```bash
claude mcp remove gbrain-demo || true
claude mcp add gbrain-demo -- "$HOME/.gbrain-demos/bin/gbrain-demo-serve"
```

Acceptance:

- `gbrain-demo setup` can be run twice safely.
- After setup, Claude has an MCP server named `gbrain-demo`.
- The command does not modify Felix's real `~/.gbrain`.

### `gbrain-demo list`

Purpose: show local demo state.

Output should include:

- available packs
- created demo brains
- active demo brain, resolved from `~/.gbrain-demos/current`

Example:

```text
Packs:
  status-loop
  crm

Brains:
  status-loop
  crm-working

Active:
  status-loop
```

### `gbrain-demo create <pack> [--name <brain>]`

Purpose: create a local demo brain from a demo pack.

Default:

```text
pack=status-loop -> brain=status-loop
```

Behavior:

1. Resolve pack from:

```text
./demo-packs/<pack>
~/.gbrain-demos/packs/<pack>
```

2. Create:

```text
~/.gbrain-demos/brains/<brain>/
~/.gbrain-demos/brains/<brain>/repo/
```

3. Copy pack corpus into the brain repo:

```text
pack/corpus/* -> brain/repo/*
```

4. Initialize GBrain:

```bash
GBRAIN_HOME="$HOME/.gbrain-demos/brains/<brain>" \
  gbrain init --pglite --non-interactive --no-embedding
```

Use `--no-embedding` for MVP so demos work without provider keys. Keyword search is enough for the first proof. A later version can add `--with-embeddings`.

5. Import corpus:

```bash
GBRAIN_HOME="$HOME/.gbrain-demos/brains/<brain>" \
  gbrain import "$HOME/.gbrain-demos/brains/<brain>/repo" --no-embed
```

6. Extract graph data:

```bash
GBRAIN_HOME="$HOME/.gbrain-demos/brains/<brain>" \
  gbrain extract links --source db

GBRAIN_HOME="$HOME/.gbrain-demos/brains/<brain>" \
  gbrain extract timeline --source db
```

7. Apply pack config if present:

```text
demo.yaml:
  title:
  suggested_questions:
  search_mode:
```

For MVP, only `title` and `suggested_questions` are required. `search_mode` is optional.

Acceptance:

- Creating a pack produces a usable local GBrain.
- `GBRAIN_HOME=... gbrain stats` shows pages > 0.
- Re-running create with an existing brain refuses unless `--force` is passed.

### `gbrain-demo create-empty <name>`

Purpose: let Felix make a blank editable demo brain on the fly.

Behavior:

1. Create `~/.gbrain-demos/brains/<name>/repo`.
2. Initialize local GBrain with `--pglite --non-interactive --no-embedding`.
3. Create a starter `README.md` in the repo.
4. Import the repo.

Acceptance:

- Felix can switch to the empty brain and fill it through Claude.
- The brain starts isolated from real data.

### `gbrain-demo switch <brain|real>`

Purpose: point Claude's `gbrain-demo` MCP server at a local demo brain.

Behavior for demo brain:

```bash
ln -sfn "$HOME/.gbrain-demos/brains/<brain>" "$HOME/.gbrain-demos/current"
```

Then print:

```text
Switched gbrain-demo to <brain>.
Restart Claude Code session if it already had the MCP subprocess running.
Ask Claude: call get_brain_identity.
```

Behavior for `real`:

MVP should not repoint `gbrain-demo` at `~/.gbrain`. Keep real brain outside the sidecar to avoid accidental writes. Print:

```text
The gbrain-demo connector is for demo brains only.
Use your normal `gbrain` MCP connector for the real brain.
```

Acceptance:

- `gbrain-demo switch status-loop` updates the `current` symlink.
- New Claude sessions using `gbrain-demo` serve the selected brain.
- Switching does not mutate the selected brain.

### `gbrain-demo pack <brain> --name <pack>`

Purpose: export a live edited demo brain into a reusable demo pack.

Behavior:

1. Resolve source brain:

```text
~/.gbrain-demos/brains/<brain>
```

2. Export pages to a temporary directory:

```bash
GBRAIN_HOME="$HOME/.gbrain-demos/brains/<brain>" \
  gbrain export --dir <tmp>
```

3. Create pack:

```text
~/.gbrain-demos/packs/<pack>/
~/.gbrain-demos/packs/<pack>/corpus/
~/.gbrain-demos/packs/<pack>/demo.yaml
~/.gbrain-demos/packs/<pack>/storyboard.md
```

4. Copy exported markdown into `corpus/`.
5. Write minimal `demo.yaml`:

```yaml
name: <pack>
source_brain: <brain>
created_at: <iso timestamp>
suggested_questions: []
```

6. Write placeholder `storyboard.md` if none exists.

Acceptance:

- A brain edited through Claude can be saved as a pack.
- `gbrain-demo create <pack> --name <new-brain>` recreates the exported data.

### `gbrain-demo delete <brain>`

Purpose: cleanup local demo brains.

Behavior:

- Refuse if `<brain>` is active.
- Remove `~/.gbrain-demos/brains/<brain>` after confirmation unless `--yes`.
- Never delete packs.

Acceptance:

- Active brain cannot be deleted accidentally.
- Real `~/.gbrain` cannot be targeted.

## Minimal Pack Format

Repository layout:

```text
demo-packs/
  status-loop/
    demo.yaml
    storyboard.md
    corpus/
      people/felix-example.md
      companies/acme-example.md
      meetings/2026-06-20-status-sync.md
      projects/status-loop.md
```

`demo.yaml`:

```yaml
name: status-loop
title: Founder CTO Status Loop
description: Demo brain for shipping status, blockers, customer feedback, and plan drift.
suggested_questions:
  - What is blocked this week?
  - Where did the plan drift?
  - What customer feedback should become tickets?
```

For MVP, no schema validation beyond required `name`.

## Starter Pack Required

Ship one starter pack: `status-loop`.

Minimum corpus:

- 2 people pages
- 2 company/customer pages
- 2 meeting pages
- 1 roadmap/plan page
- 1 customer feedback page
- 1 decision log page
- 1 project/status page

All names must be fictional placeholders. Do not use real people, companies, or funds.

## Implementation Recommendation

Use one executable shell script first:

```text
bin/gbrain-demo
```

Install flow can symlink it into:

```text
~/.local/bin/gbrain-demo
```

or print:

```bash
export PATH="/path/to/gbrain-demo-creator/bin:$PATH"
```

Do not add a package manager until the CLI shape proves useful.

## Out of Scope For MVP

- Modifying GBrain core
- Hosted demo brains
- Supabase/R2 setup
- OAuth clients
- Autopilot services
- Semantic embeddings as a requirement
- Remote MCP
- Multi-user permissions
- GUI
- Automatic Claude session restart
- Full YAML schema engine

## Manual Test Plan

Run from this repo:

```bash
./bin/gbrain-demo setup
./bin/gbrain-demo list
./bin/gbrain-demo create status-loop
./bin/gbrain-demo switch status-loop
```

Then verify:

```bash
GBRAIN_HOME="$HOME/.gbrain-demos/brains/status-loop" gbrain stats
GBRAIN_HOME="$HOME/.gbrain-demos/current" gbrain search "blocked"
```

Create and export an on-the-fly brain:

```bash
./bin/gbrain-demo create-empty crm-working
./bin/gbrain-demo switch crm-working
GBRAIN_HOME="$HOME/.gbrain-demos/current" gbrain put companies/acme-example < some-file.md
./bin/gbrain-demo pack crm-working --name crm-demo
./bin/gbrain-demo create crm-demo --name crm-demo-copy
GBRAIN_HOME="$HOME/.gbrain-demos/brains/crm-demo-copy" gbrain stats
```

Expected:

- stats for created brains show pages > 0 after import/export
- switching changes `~/.gbrain-demos/current`
- real `~/.gbrain` is not modified

## Open Questions

1. Should the MCP server name be `gbrain-demo` or should setup optionally replace `gbrain`?
   - MVP answer: use `gbrain-demo` to avoid damaging Felix's real setup.
2. Should embeddings be enabled if provider keys exist?
   - MVP answer: no, use keyword search first. Add `--with-embeddings` later.
3. Should packs live in this repo or a separate GitHub repo?
   - MVP answer: this repo ships starter packs, and user-created packs live under `~/.gbrain-demos/packs`.
4. Should `switch real` exist?
   - MVP answer: no, not for the demo connector. Felix keeps his normal real-brain connector separately.

## Definition Of Done

1. `bin/gbrain-demo` implements `setup`, `list`, `create`, `create-empty`, `switch`, `pack`, and `delete`.
2. `demo-packs/status-loop` exists with valid placeholder markdown data.
3. A fresh laptop with GBrain and Claude Code installed can run setup and create the status-loop demo.
4. Claude can connect through the `gbrain-demo` MCP entry to the active demo brain.
5. A live edited brain can be exported to a pack and recreated as a second brain.
6. No command writes to or deletes Felix's real `~/.gbrain`.
