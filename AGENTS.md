# Luật cho AI làm việc trong repo này

## Code

- **Không viết comment** trong code, script và cấu hình. Đặt tên cho rõ; lý do thì viết trong commit message.
- Ngoại lệ: shebang, chỉ thị cho công cụ (`@ts-expect-error`, `//go:build`, `//go:embed`), header giấy phép.

## Giao diện (`web/`)

Cài skill một lần sau khi clone: `cd web && bunx skills add shadcn/ui`. MCP shadcn khai báo ở `.mcp.json`.

1. Trước khi viết UI, tìm component qua MCP shadcn hoặc `bunx shadcn docs`. Có rồi thì `bunx --bun shadcn@latest add`.
2. Ngoài `components/ui`, không viết tay `<table>`, `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`.
3. Bảng: `shadcn add table` rồi làm theo trang Data Table, TanStack Table v9 (`useTable`, `tableFeatures`). Lọc và phân trang do API làm.
4. Base của project là Base UI: dùng `render`, không dùng `asChild`.
5. Chỉ dùng token màu (`bg-background`, `text-muted-foreground`).
6. Không sửa `components/ui` nếu không ghi lý do trong PR.
7. Thiếu component thì hỏi, không tự chế.
8. Dùng bun, không dùng npm.
