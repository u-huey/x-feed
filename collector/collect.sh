#!/usr/bin/env bash
set -euo pipefail

out=${1:?cách dùng: collect.sh <file.json>}
dir=$(cd "$(dirname "$0")" && pwd)
export PATH="$HOME/.local/bin:$PATH"
export XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"

cat "$dir/read-posts.js" "$dir/read-news.js" "$dir/collect.js" | ardia browse script --close --timeout 10m --out "$out"
