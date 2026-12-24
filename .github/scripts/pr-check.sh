#!/usr/bin/env bash
# Fail nếu mô tả PR (PR_BODY) thiếu issue hoặc thiếu bằng chứng hợp với file đã đổi (CHANGED_FILES).
set -euo pipefail

# Bỏ comment HTML vì người đọc PR không thấy nó.
body=$(printf '%s' "${PR_BODY:-}" | tr -d '\r' | perl -0pe 's/<!--.*?-->//gs')
failed=0

if ! grep -qiE '(^|[^[:alnum:]_])closes #[0-9]+' <<<"$body"; then
  echo "Thiếu 'Closes #N'."
  failed=1
fi

# Lấy mục Verification; dòng '## ' nằm trong khối code không phải tiêu đề.
verification=$(awk '/^[[:space:]]*```/{code = !code} !code && /^## /{inside = /^## Verification/} inside' <<<"$body")

# Đếm số lần một mẫu xuất hiện trong mục Verification.
count() { { grep -oE "$1" <<<"$verification" || true; } | wc -l | tr -d ' '; }
images=$(count '!\[[^]]*\]\([^)]+\)|<img ')
# Video tải lên GitHub hiện thành một đường dẫn đứng riêng một dòng.
videos=$(count '<video |^https://github\.com/user-attachments/assets/[[:alnum:]-]+ *$')
# Dòng chữ nằm trong khối code.
output_lines=$(awk '/^[[:space:]]*```/{code = !code; next} code && NF' <<<"$verification" | wc -l | tr -d ' ')

if grep -qE '^web/.*\.(tsx|jsx|css|scss|html|svg|png)$' <<<"${CHANGED_FILES:-}"; then
  if ((videos == 0 && images < 2)); then
    echo "PR đổi giao diện: mục Verification cần ảnh trước và sau, hoặc video."
    failed=1
  fi
elif ((videos == 0 && images == 0 && output_lines == 0)); then
  echo "Mục Verification cần kết quả lệnh trong khối code, hoặc ảnh, video."
  failed=1
fi

exit "$failed"
