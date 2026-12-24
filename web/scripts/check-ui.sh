#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
failed=0
prefixes='(text|bg|border(-[trblxyse])?|ring|fill|stroke|from|via|to|outline|shadow|decoration|divide|accent|caret)'
palette='((slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}|white|black)'

forbid() {
  if grep -rnE "$2" . --include='*.ts' --include='*.tsx' --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=out --exclude-dir=.claude |
    grep -v '^\./components/ui/'; then
    echo "Luật UI: $1"
    failed=1
  fi
}

forbid "dùng component shadcn thay cho thẻ viết tay" '<(table|button|input|select|textarea|dialog)([[:space:]/>]|$)'
forbid "chỉ dùng token màu, không dùng màu cứng" "(^|[^[:alnum:]-])$prefixes-$palette([^[:alnum:]-]|$)|-\[(rgb|hsl|oklch)|#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})([^0-9a-zA-Z]|$)"
forbid "TanStack Table phải dùng API v9 (useTable)" 'useReactTable|getCoreRowModel'

exit "$failed"
