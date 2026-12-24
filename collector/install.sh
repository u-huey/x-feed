#!/usr/bin/env bash
set -euo pipefail

dir=$(cd "$(dirname "$0")" && pwd)
export PATH="$HOME/.local/bin:$PATH"
[[ $dir == "$HOME/x-feed/collector" ]] || { echo "clone repo vào ~/x-feed trước" >&2; exit 1; }
[[ -f $HOME/.config/x-feed/env ]] || { echo "thiếu ~/.config/x-feed/env (XFEED_URL, XFEED_TOKEN)" >&2; exit 1; }
for tool in ardia jq xh; do
  command -v "$tool" >/dev/null || { echo "thiếu $tool" >&2; exit 1; }
done

install -d "$HOME/.config/systemd/user"
install -m 644 "$dir/x-feed.service" "$dir/x-feed.timer" "$HOME/.config/systemd/user/"
systemctl --user daemon-reload
systemctl --user enable --now x-feed.timer
systemctl --user list-timers x-feed.timer --no-pager
