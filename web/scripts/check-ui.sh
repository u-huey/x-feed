#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
failed=0

forbid() {
  if grep -rnE "$2" app components hooks lib --include='*.ts' --include='*.tsx' --exclude-dir=ui; then
    echo "Luật UI: $1"
    failed=1
  fi
}

forbid "dùng component shadcn thay cho thẻ viết tay" '<(table|button|input|select|textarea|dialog)([[:space:]/>]|$)'
forbid "chỉ dùng token màu, không dùng màu cứng" '(text|bg|border|ring|fill|stroke)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}|#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})([^0-9a-zA-Z]|$)'
forbid "TanStack Table phải dùng API v9 (useTable)" 'useReactTable|getCoreRowModel'

exit "$failed"
