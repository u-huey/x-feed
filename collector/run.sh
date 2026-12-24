#!/usr/bin/env bash
set -euo pipefail

dir=$(cd "$(dirname "$0")" && pwd)
export PATH="$HOME/.local/bin:$PATH"
: "${XFEED_URL:?thiếu XFEED_URL}" "${XFEED_TOKEN:?thiếu XFEED_TOKEN}"
collect=${XFEED_COLLECT:-$dir/collect.sh}
outbox=${XFEED_OUTBOX:-$HOME/.local/state/x-feed/outbox}
keep=16
status=0

mkdir -p "$outbox"
batch=$outbox/$(date -u +%Y%m%dT%H%M%S.%NZ).json

if ! "$collect" "$batch.part" || ! jq -e '.posts | length > 0' "$batch.part" >/dev/null; then
  jq -n '{posts: [], news: [], errors: ["không lấy được bài, xem: journalctl --user -u x-feed"]}' >"$batch.part"
  status=1
fi
mv "$batch.part" "$batch"

ls -1r "$outbox"/*.json | tail -n +$((keep + 1)) | xargs -r rm

for file in "$outbox"/*.json; do
  code=$(xh --print=h --timeout=60 POST "$XFEED_URL/api/ingest" "Authorization:Bearer $XFEED_TOKEN" \
    Content-Type:application/json <"$file" | awk 'NR == 1 { print $2 }') || true
  case $code in
    204) rm "$file" ;;
    400 | 413)
      mv "$file" "${file%.json}.bad"
      echo "máy chủ từ chối ${file##*/}: $code" >&2
      status=1
      ;;
    *)
      echo "chưa gửi được (${code:-không nối được}), giữ lại cho lần sau" >&2
      exit 1
      ;;
  esac
done

exit "$status"
