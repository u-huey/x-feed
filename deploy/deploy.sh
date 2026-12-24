#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
repo=ghcr.io/u-huey/x-feed
tag=${1:-}
[[ $tag =~ ^[0-9a-f]{40}$ ]] || { echo "tag phải là SHA đủ 40 ký tự" >&2; exit 2; }

exec 9>deploy.lock
flock 9
previous=$(cat current 2>/dev/null || true)

compose() { XFEED_TAG=$1 docker compose "${@:2}"; }

healthy() {
  for _ in {1..20}; do
    docker exec x-feed wget -qO /dev/null http://127.0.0.1:8080/api/authors 2>/dev/null && return
    sleep 1
  done
  return 1
}

start() { compose "$1" up -d --force-recreate && healthy; }

docker image inspect "$repo:$tag" >/dev/null 2>&1 || compose "$tag" pull -q

if [[ -n $previous ]]; then
  compose "$previous" stop
  backup=backups/$(date -u +%Y%m%dT%H%M%S)-${previous:0:7}.tar.gz
  tar -czf "$backup" data || { compose "$previous" start; exit 1; }
  echo "đã sao lưu: $backup"
  ls -1t backups/*.tar.gz | tail -n +15 | xargs -r rm
fi

if start "$tag"; then
  echo "$tag" >current
  docker images "$repo" --format '{{.Tag}}' | grep -vxE "$tag|${previous:-$tag}" |
    xargs -r -I{} docker rmi "$repo:{}" >/dev/null || true
  echo "deploy xong: ${tag:0:7}"
  exit 0
fi

echo "bản ${tag:0:7} không chạy được" >&2
docker logs --tail 30 x-feed >&2 || true
if [[ -n $previous ]]; then
  start "$previous" && echo "đã quay về ${previous:0:7}" >&2
fi
exit 1
