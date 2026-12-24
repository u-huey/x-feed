#!/usr/bin/env bash
# Đọc mô tả PR từ biến PR_BODY, fail nếu thiếu issue hoặc thiếu ảnh bằng chứng.
set -euo pipefail

body=$(printf '%s' "${PR_BODY:-}" | tr -d '\r')
failed=0

if ! grep -qiE 'closes #[0-9]+' <<<"$body"; then
  echo "Thiếu 'Closes #N'."
  failed=1
fi

verification=$(awk '/^## /{inside = /^## Verification/} inside' <<<"$body")
if ! grep -qE '!\[[^]]*\]\([^)]+\)|<img |<video |github\.com/user-attachments/' <<<"$verification"; then
  echo "Mục Verification chưa có ảnh hoặc video."
  failed=1
fi

exit "$failed"
