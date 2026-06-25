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
command -v gbrain
```

Edit `.env`:

```dotenv
GBRAIN_BIN=/Users/felix/.bun/bin/gbrain
ZEROENTROPY_API_KEY=ze_...
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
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
gbrain-demo create status-loop
gbrain-demo switch status-loop
```

Restart the Claude Code session if it already had MCP tools loaded. Then ask
Claude to call `get_brain_identity` using the `gbrain-demo` server.

## Basic Flow

```bash
gbrain-demo setup
gbrain-demo create status-loop
gbrain-demo switch status-loop
```

Then restart the Claude Code session if it already had MCP tools loaded, and ask
Claude to call `get_brain_identity`.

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

### `gbrain-demo create status-loop`

Creates a new local demo brain from the `status-loop` demo pack.

It:

1. Creates `~/.gbrain-demos/brains/status-loop`
2. Copies the pack's fake markdown data into it
3. Runs `gbrain init`
4. Imports the markdown pages
5. Runs embeddings
6. Extracts links and timeline data

Result: a working local demo brain with fake status-loop data, embeddings, and
graph extraction.

### `gbrain-demo switch status-loop`

Points Claude's `gbrain-demo` MCP connector at the `status-loop` brain.

Technically, it updates:

```text
~/.gbrain-demos/current -> ~/.gbrain-demos/brains/status-loop
```

After this, new Claude sessions using `gbrain-demo` talk to the status-loop demo
brain.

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
gbrain-demo create <pack> [--name <brain>] [--force] [--no-embeddings]
gbrain-demo create-empty <name> [--force] [--no-embeddings]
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
