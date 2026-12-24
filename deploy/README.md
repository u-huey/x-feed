# Deploy

Gộp vào `main` có đổi `api/`, `web/` hoặc `Dockerfile` thì workflow `deploy` đẩy image lên ghcr. Nó chỉ cài lên VPS khi biến repo `DEPLOY_ENABLED` là `true`; đặt khác đi là tắt.

## Cài một lần

1. VPS: chép thư mục `deploy/` lên, chạy `./install.sh "<public key>"` bằng root.
2. GitHub: tạo environment `production`, chỉ cho nhánh `main`, với secret `DEPLOY_HOST`, `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS`.
3. GitHub: sau lần đẩy image đầu, đổi package `x-feed` sang public.
4. VPS: thêm khối trong `Caddyfile` vào `/opt/draw/Caddyfile`. Tạo `HASH` bằng `docker exec -it draw-caddy-1 caddy hash-password`. Chạy `caddy validate` trước khi reload.

Sửa `deploy.sh` hoặc `compose.yml` thì phải chạy lại `install.sh`; workflow không tự cập nhật hai file này.

## Khôi phục

Bản mới không trả lời thì script tự quay về image cũ. Dữ liệu không tự ghi đè: bản sao lưu nằm ở `/opt/x-feed/backups`, giữ 14 bản.
