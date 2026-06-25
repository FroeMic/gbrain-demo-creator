# GBrain Demo Creator

Small sidecar for creating and switching local GBrain demo brains.

It does not replace GBrain. It assumes `gbrain` is already installed and uses
local `GBRAIN_HOME` directories under `~/.gbrain-demos`.

## Install

## Step-by-step setup for Felix

### 1. Install Bun

```bash
curl -fsSL https://bun.sh/install | bash
export PATH="$HOME/.bun/bin:$PATH"
```

Add this to the shell profile too, so new terminals can find Bun:

```bash
echo 'export PATH="$HOME/.bun/bin:$PATH"' >> ~/.zshrc
```

### 2. Install GBrain

```bash
bun install -g github:garrytan/gbrain
gbrain --version
```

### 3. Configure `.env`

Real demos should use embeddings. Configure them in this repo's `.env` file so
the Claude MCP startup script can load them consistently.

```bash
cp .env.example .env
command -v gbrain   # note YOUR absolute gbrain path
```

Edit `.env`. **`GBRAIN_BIN` must be the absolute path from `command -v gbrain`** — the
MCP server runs with no shell `PATH`, so a wrong/placeholder value (e.g. the
`.env.example` default) makes the connector exit immediately with
`env: …/gbrain: No such file or directory`.

```dotenv
# absolute path from `command -v gbrain` — NOT the placeholder
GBRAIN_BIN=/Users/you/.bun/bin/gbrain
ZEROENTROPY_API_KEY=ze_...
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
```

Or set it automatically so it can't be wrong:

```bash
sed -i '' "s#^GBRAIN_BIN=.*#GBRAIN_BIN=$(command -v gbrain)#" .env
```

`ZEROENTROPY_API_KEY` is preferred. If it is missing but `OPENAI_API_KEY` exists,
`gbrain-demo` falls back to OpenAI embeddings. If neither exists, demo creation
refuses unless `--no-embeddings` is explicitly passed.

### 4. Install Claude Code

Verify the Claude CLI exists:

```bash
claude --version
```

### 5. Install `gbrain-demo`

From this repo:

```bash
./install.sh
```

Make sure `~/.local/bin` is on PATH:

```bash
export PATH="$HOME/.local/bin:$PATH"
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc
```

Or use the sidecar directly from the repo:

```bash
./bin/gbrain-demo --help
```

### 6. Set up Claude's demo connector

```bash
gbrain-demo setup
```

This creates the local demo workspace and registers a Claude MCP server named
`gbrain-demo`.

### 7. Create and switch to a demo brain

```bash
gbrain-demo create investor-portfolio
gbrain-demo switch investor-portfolio
```

Restart the Claude Code session if it already had MCP tools loaded. Then ask
Claude to call `get_brain_identity` using the `gbrain-demo` server.

## Basic Flow

```bash
gbrain-demo setup
gbrain-demo create investor-portfolio
gbrain-demo switch investor-portfolio
```

Then restart the Claude Code session if it already had MCP tools loaded, and ask
Claude to call `get_brain_identity`.

## Demoing a brain in Claude

`gbrain-demo setup` registers the `gbrain-demo` MCP server with **Claude Code** (the
terminal agent). That — and the plain `gbrain` CLI — are the reliable ways to demo.

### Reliable surfaces

- **`gbrain` CLI** (always works, one process, no connector layer):

  ```bash
  GBRAIN_HOME=~/.gbrain-demos/current \
    gbrain ask "What's the real state of Northwind, and the one question that matters?"
  ```

- **Claude Code** (the agentic demo): after `gbrain-demo switch <brain>`, restart the
  Claude Code session and ask it to call `get_brain_identity`, then run the demo
  questions. The connector is per-workspace, so a real brain in another project never
  interferes.

> Claude **Desktop** connectors are global to the app, and a demo brain's PGLite database
> is single-writer — so Desktop needs per-chat connector toggling and can fight the CLI
> for the lock. Prefer Claude Code for the agentic demo. If you must use Desktop, give
> each brain its own connector with a pinned `GBRAIN_HOME` and disable the real-brain
> connector in the demo chat (never delete it).

### AGENTS.md template

So the agent actually *uses* the brain instead of answering from memory, drop an
`AGENTS.md` into the workspace you demo from (or paste it as a system/project prompt):

```markdown
# AGENTS.md — demo brain

You have a GBrain knowledge base connected over MCP (the `gbrain-demo` connector). It is
the source of truth for the people, companies, deals, and history in this workspace.

## Hard rules
1. Search the brain BEFORE answering anything about a person, company, deal, metric, or
   past event — even if you think you already know. File contents are current; your
   memory of them is not.
2. Never fabricate. If the brain has nothing on something, say so plainly and stop — do
   not invent state, numbers, or history. A clean "the brain has nothing on X" is the
   correct answer, not a failure.
3. Prefer compiled truth: each entity page has a Compiled-Truth section (above the `---`)
   for current state and a Timeline (below) for evidence. "What's the state?" → read
   above the line; "what happened?" → read below.
4. Before writing a page, read `RESOLVER.md` and the directory's `README.md`, file it in
   its one correct home, and reference other entities by their canonical slug.
5. Corrections are the highest-value input — write them straight back to the brain.

## Identity
On request, call `get_brain_identity` and report which brain you're connected to, so the
user can confirm they're demoing the right one.
```

### One connector per brain (fast switching, no restart)

To flip between demo brains without the `switch` + restart dance, register one per-brain
connector pinned to a fixed `GBRAIN_HOME` (each brain is its own PGLite file, so there is
no lock clash):

```bash
claude mcp add gbrain-investor --scope local \
  -e GBRAIN_HOME="$HOME/.gbrain-demos/brains/investor-portfolio" \
  -- "$HOME/.gbrain-demos/bin/gbrain-demo-serve"
```

Repeat per brain; switching is then just opening the workspace where that connector is
scoped (or enabling it).

## Commands

### `./install.sh`

Installs the sidecar command by symlinking it to:

```text
~/.local/bin/gbrain-demo
```

After that, `gbrain-demo` can be run from anywhere, assuming `~/.local/bin` is on
your `PATH`.

### `gbrain-demo setup`

One-time setup for Claude integration.

It creates:

```text
~/.gbrain-demos/
~/.gbrain-demos/brains/
~/.gbrain-demos/packs/
~/.gbrain-demos/bin/
```

Then it creates a wrapper that runs:

```bash
bin/gbrain-demo-serve
```

The startup script loads `.env`, sets `GBRAIN_HOME=~/.gbrain-demos/current`, and
then runs `gbrain serve`.

Finally, it registers that wrapper with Claude as an MCP server named
`gbrain-demo`.

### `gbrain-demo create investor-portfolio`

Creates a new local demo brain from the `investor-portfolio` demo pack.

It:

1. Creates `~/.gbrain-demos/brains/investor-portfolio`
2. Copies the pack's fake markdown data into it
3. Runs `gbrain init` (on the pack's `schema_pack:` if it declares one, e.g.
   `gbrain-investor`; otherwise the gbrain default)
4. Imports the markdown pages
5. Runs embeddings
6. Extracts links and timeline data

Result: a working local demo brain with fake data, embeddings, and graph
extraction.

### `gbrain-demo switch investor-portfolio`

Points Claude's `gbrain-demo` MCP connector at the `investor-portfolio` brain.

Technically, it updates:

```text
~/.gbrain-demos/current -> ~/.gbrain-demos/brains/investor-portfolio
```

After this, new Claude sessions using `gbrain-demo` talk to the investor-portfolio
demo brain.

### `gbrain-demo list`

Shows:

- available demo packs
- created demo brains
- currently active demo brain

### `gbrain-demo create-empty crm-working`

Creates a blank local demo brain called `crm-working`.

Use this when Felix wants to build a demo manually or on the fly through Claude.
Embeddings are enabled by default here too.

### `gbrain-demo pack crm-working --name crm-demo`

Exports an edited live demo brain into a reusable demo pack.

So if Felix creates and fills `crm-working`, this saves it as:

```text
~/.gbrain-demos/packs/crm-demo
```

Later he can recreate it with:

```bash
gbrain-demo create crm-demo
```

### `gbrain-demo delete crm-working`

Deletes a local demo brain.

It refuses to delete the currently active brain unless you switch away first.

## Command Reference

```bash
gbrain-demo setup
gbrain-demo list
gbrain-demo create <pack> [--name <brain>] [--force] [--no-embeddings] [--schema-pack <pack>]
gbrain-demo create-empty <name> [--force] [--no-embeddings] [--schema-pack <pack>]
gbrain-demo switch <brain>
gbrain-demo pack <brain> --name <pack> [--force]
gbrain-demo delete <brain> [--yes]
```

## Model

```text
demo pack  = reusable corpus and storyboard
demo brain = local editable GBrain instance
switch     = repoint Claude's gbrain-demo MCP wrapper
```

This MVP intentionally keeps Felix's real `~/.gbrain` out of the sidecar. The
`gbrain-demo` MCP entry is for demo brains only.
