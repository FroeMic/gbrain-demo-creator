import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const repoRoot = resolve(import.meta.dir, "..");
const cli = join(repoRoot, "bin", "gbrain-demo");
const builtInPack = "fundraising";
const builtInSchemaPack = "gbrain-fundraising";

let tmp: string;
let home: string;
let fakeBin: string;
let env: NodeJS.ProcessEnv;

function writeExecutable(path: string, content: string) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
  chmodSync(path, 0o755);
}

function run(args: string[], extraEnv: NodeJS.ProcessEnv = {}) {
  return spawnSync(cli, args, {
    cwd: repoRoot,
    env: { ...env, ...extraEnv },
    encoding: "utf8",
  });
}

function runBin(binPath: string, args: string[], extraEnv: NodeJS.ProcessEnv = {}) {
  return spawnSync(binPath, args, {
    cwd: repoRoot,
    env: { ...env, ...extraEnv },
    encoding: "utf8",
  });
}

function installFakes() {
  writeExecutable(join(fakeBin, "claude"), `#!/usr/bin/env bash
set -euo pipefail
echo "$@" >> "$HOME/claude.log"
`);

  writeExecutable(join(fakeBin, "gbrain"), `#!/usr/bin/env bash
set -euo pipefail
echo "GBRAIN_HOME=$GBRAIN_HOME gbrain $*" >> "$HOME/gbrain.log"
cmd="$1"; shift || true
case "$cmd" in
  init)
    mkdir -p "$GBRAIN_HOME/.gbrain"
    printf '{"engine":"pglite"}\\n' > "$GBRAIN_HOME/.gbrain/config.json"
    ;;
  import)
    src="$1"
    count=$(find "$src" -type f -name '*.md' | wc -l | tr -d ' ')
    echo "$count" > "$GBRAIN_HOME/page-count"
    ;;
  export)
    out=""
    while [ "$#" -gt 0 ]; do
      case "$1" in
        --dir) out="$2"; shift 2 ;;
        *) shift ;;
      esac
    done
    mkdir -p "$out/companies"
    printf '# Acme Example\\n' > "$out/companies/acme-example.md"
    ;;
  stats)
    c="$(cat "$GBRAIN_HOME/page-count" 2>/dev/null || echo 0)"
    echo "Pages: $c"
    ;;
  extract|serve|search|put)
    ;;
esac
`);
}

beforeEach(() => {
  tmp = mkdtempSync(join(tmpdir(), "gbrain-demo-test-"));
  home = join(tmp, "home");
  fakeBin = join(tmp, "bin");
  mkdirSync(home, { recursive: true });
  mkdirSync(fakeBin, { recursive: true });
  installFakes();
  env = {
    ...process.env,
    HOME: home,
    PATH: `${fakeBin}:${process.env.PATH ?? ""}`,
    ZEROENTROPY_API_KEY: "ze_test",
    OPENAI_API_KEY: undefined,
    ANTHROPIC_API_KEY: undefined,
  };
});

afterEach(() => {
  rmSync(tmp, { recursive: true, force: true });
});

describe("gbrain-demo", () => {
  test("setup creates demo directories, serve wrapper, and Claude MCP entry", () => {
    const result = run(["setup"]);

    expect(result.status).toBe(0);
    expect(existsSync(join(home, ".gbrain-demos", "brains"))).toBe(true);
    expect(existsSync(join(home, ".gbrain-demos", "packs"))).toBe(true);
    const wrapper = join(home, ".gbrain-demos", "bin", "gbrain-demo-serve");
    expect(existsSync(wrapper)).toBe(true);
    expect(statSync(wrapper).mode & 0o111).toBeGreaterThan(0);
    expect(readFileSync(wrapper, "utf8")).toContain("bin/gbrain-demo-serve");
    const claudeLog = readFileSync(join(home, "claude.log"), "utf8");
    expect(claudeLog).toContain("mcp remove gbrain-demo");
    expect(claudeLog).toContain("mcp add gbrain-demo --");
  });

  test("server startup script sources repo .env and starts active demo brain", () => {
    writeFileSync(join(repoRoot, ".env"), "ZEROENTROPY_API_KEY=ze_from_env_file\n");
    try {
      const result = spawnSync(join(repoRoot, "bin", "gbrain-demo-serve"), [], {
        env: {
          ...process.env,
          HOME: home,
          PATH: `${fakeBin}:${process.env.PATH ?? ""}`,
        },
        encoding: "utf8",
      });

      expect(result.status).toBe(0);
      const log = readFileSync(join(home, "gbrain.log"), "utf8");
      expect(log).toContain(`GBRAIN_HOME=${join(home, ".gbrain-demos", "current")} gbrain serve`);
    } finally {
      rmSync(join(repoRoot, ".env"), { force: true });
    }
  });

  test("create builds a local brain from a pack and imports corpus", () => {
    const result = run(["create", builtInPack]);

    expect(result.status).toBe(0);
    const brain = join(home, ".gbrain-demos", "brains", builtInPack);
    expect(existsSync(join(brain, ".gbrain", "config.json"))).toBe(true);
    expect(existsSync(join(brain, "repo", "people"))).toBe(true);
    expect(Number(readFileSync(join(brain, "page-count"), "utf8"))).toBeGreaterThan(0);
    const log = readFileSync(join(home, "gbrain.log"), "utf8");
    expect(log).toContain(`GBRAIN_HOME=${brain} gbrain init --pglite --non-interactive --schema-pack ${builtInSchemaPack} --embedding-model zeroentropyai:zembed-1 --embedding-dimensions 1280`);
    expect(log).toContain(`GBRAIN_HOME=${brain} gbrain import ${join(brain, "repo")} --no-embed`);
    expect(log).toContain(`GBRAIN_HOME=${brain} gbrain embed --stale`);
    expect(log).toContain("gbrain extract links --source db");
    expect(log).toContain("gbrain extract timeline --source db");
  });

  test("create refuses without an embedding key unless no-embeddings is explicit", () => {
    const missing = run(["create", builtInPack, "--name", "no-key"], { ZEROENTROPY_API_KEY: undefined, OPENAI_API_KEY: undefined });
    expect(missing.status).not.toBe(0);
    expect(missing.stderr).toContain("Missing embedding provider");

    const allowed = run(["create", builtInPack, "--name", "offline", "--no-embeddings"], { ZEROENTROPY_API_KEY: undefined, OPENAI_API_KEY: undefined });
    expect(allowed.status).toBe(0);
    const brain = join(home, ".gbrain-demos", "brains", "offline");
    const log = readFileSync(join(home, "gbrain.log"), "utf8");
    expect(log).toContain(`GBRAIN_HOME=${brain} gbrain init --pglite --non-interactive --schema-pack ${builtInSchemaPack} --no-embedding`);
  });

  test("create loads embedding keys from repo .env", () => {
    writeFileSync(join(repoRoot, ".env"), "ZEROENTROPY_API_KEY=ze_from_env_file\n");
    try {
      const result = run(["create", builtInPack, "--name", "from-env"], { ZEROENTROPY_API_KEY: undefined, OPENAI_API_KEY: undefined });

      expect(result.status).toBe(0);
      const brain = join(home, ".gbrain-demos", "brains", "from-env");
      const log = readFileSync(join(home, "gbrain.log"), "utf8");
      expect(log).toContain(`GBRAIN_HOME=${brain} gbrain init --pglite --non-interactive --schema-pack ${builtInSchemaPack} --embedding-model zeroentropyai:zembed-1 --embedding-dimensions 1280`);
    } finally {
      rmSync(join(repoRoot, ".env"), { force: true });
    }
  });

  test("switch updates the active symlink and refuses unknown brains", () => {
    expect(run(["create", builtInPack]).status).toBe(0);

    const switched = run(["switch", builtInPack]);
    expect(switched.status).toBe(0);
    expect(resolve(join(home, ".gbrain-demos", "current"))).toBe(join(home, ".gbrain-demos", "current"));
    expect(readFileSync(join(home, ".gbrain-demos", "current", ".gbrain", "config.json"), "utf8")).toContain("pglite");

    const missing = run(["switch", "missing"]);
    expect(missing.status).not.toBe(0);
    expect(missing.stderr).toContain("Unknown demo brain");
  });

  test("pack exports a live brain into a reusable pack", () => {
    expect(run(["create-empty", "crm-working"]).status).toBe(0);

    const result = run(["pack", "crm-working", "--name", "crm-demo"]);

    expect(result.status).toBe(0);
    const pack = join(home, ".gbrain-demos", "packs", "crm-demo");
    expect(existsSync(join(pack, "demo.yaml"))).toBe(true);
    expect(existsSync(join(pack, "storyboard.md"))).toBe(true);
    expect(existsSync(join(pack, "corpus", "companies", "acme-example.md"))).toBe(true);
    expect(readFileSync(join(pack, "demo.yaml"), "utf8")).toContain("name: crm-demo");
  });

  test("installed symlink can still resolve built-in demo packs", () => {
    const installed = join(fakeBin, "gbrain-demo-installed");
    symlinkSync(cli, installed);

    const result = runBin(installed, ["create", builtInPack, "--name", "from-symlink"]);

    expect(result.status).toBe(0);
    expect(existsSync(join(home, ".gbrain-demos", "brains", "from-symlink", "repo", "people"))).toBe(true);
  });
});
