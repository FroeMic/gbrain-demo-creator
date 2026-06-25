#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INSTALL_DIR="${HOME}/.local/bin"

mkdir -p "$INSTALL_DIR"
ln -sfn "$ROOT_DIR/bin/gbrain-demo" "$INSTALL_DIR/gbrain-demo"

if [ ! -f "$ROOT_DIR/.env" ] && [ -f "$ROOT_DIR/.env.example" ]; then
  cp "$ROOT_DIR/.env.example" "$ROOT_DIR/.env"
fi

cat <<EOF
Installed gbrain-demo -> $INSTALL_DIR/gbrain-demo

Make sure this is on PATH:
  export PATH="\$HOME/.local/bin:\$PATH"

Next:
  edit $ROOT_DIR/.env
  gbrain-demo setup
  gbrain-demo create status-loop
  gbrain-demo switch status-loop
EOF
