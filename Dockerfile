FROM oven/bun:1.4.0 AS web
WORKDIR /web
COPY web/package.json web/bun.lock ./
RUN bun install --frozen-lockfile
COPY web ./
RUN bun run build

FROM golang:1.27.4-alpine AS api
WORKDIR /api
COPY api/go.mod api/go.sum ./
RUN go mod download
COPY api ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags=-s -o /x-feed .

FROM alpine:3
RUN adduser -D -u 10001 xfeed && mkdir /data && chown xfeed /data
COPY --from=api /x-feed /x-feed
COPY --from=web /web/out /web
USER xfeed
ENV XFEED_ADDR=0.0.0.0:8080 XFEED_DB=/data/x-feed.db XFEED_WEB=/web
ENTRYPOINT ["/x-feed"]
