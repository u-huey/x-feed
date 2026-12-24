#!/usr/bin/env bash
# Đọc mô tả PR từ biến PR_BODY, fail nếu thiếu issue hoặc thiếu ảnh bằng chứng.
set -euo pipefail

# Bỏ comment HTML vì người đọc PR không thấy nó.
body=$(printf '%s' "${PR_BODY:-}" | tr -d '\r' | perl -0pe 's/<!--.*?-->//gs')
failed=0

if ! grep -qiE '(^|[^[:alnum:]_])closes #[0-9]+' <<<"$body"; then
  echo "Thiếu 'Closes #N'."
  failed=1
fi

# Lấy mục Verification; dòng '## ' nằm trong khối code không phải tiêu đề.
verification=$(awk '/^```/{code = !code} !code && /^## /{inside = /^## Verification/} inside' <<<"$body")
if ! grep -qE '!\[[^]]*\]\([^)]+\)|<img |<video |github\.com/user-attachments/assets/' <<<"$verification"; then
  echo "Mục Verification chưa có ảnh hoặc video."
  failed=1
fi

exit "$failed"
