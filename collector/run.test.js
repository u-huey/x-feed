import { afterEach, beforeEach, expect, test } from 'bun:test';
import { chmodSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let dir;
let server;
let received;
let reply;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'x-feed-'));
  received = [];
  reply = 204;
  server = Bun.serve({
    port: 0,
    async fetch(request) {
      expect(request.headers.get('authorization')).toBe('Bearer thu');
      received.push(await request.json());
      return new Response(null, { status: reply });
    },
  });
});

afterEach(() => {
  server.stop(true);
  rmSync(dir, { recursive: true });
});

async function run(collector) {
  const fake = join(dir, 'collect');
  writeFileSync(fake, `#!/bin/sh\n${collector}\n`);
  chmodSync(fake, 0o755);
  const child = Bun.spawn([join(import.meta.dir, 'run.sh')], {
    env: {
      ...process.env,
      XFEED_URL: `http://127.0.0.1:${server.port}`,
      XFEED_TOKEN: 'thu',
      XFEED_COLLECT: fake,
      XFEED_OUTBOX: join(dir, 'outbox'),
    },
    stdout: 'ignore',
    stderr: 'ignore',
  });
  return child.exited;
}

const posts = (id) => `echo '{"posts":[{"id":"${id}"}],"news":[],"errors":[]}' > "$1"`;
const waiting = () => readdirSync(join(dir, 'outbox'));
const ids = () => received.map((batch) => batch.posts[0]?.id);

test('gửi được thì không giữ lại file', async () => {
  expect(await run(posts('1'))).toBe(0);
  expect(ids()).toEqual(['1']);
  expect(waiting()).toEqual([]);
});

test('máy chủ lỗi thì giữ file, lần sau gửi lại theo thứ tự', async () => {
  reply = 502;
  expect(await run(posts('1'))).toBe(1);
  expect(waiting()).toHaveLength(1);
  reply = 204;
  received = [];
  expect(await run(posts('2'))).toBe(0);
  expect(ids()).toEqual(['1', '2']);
  expect(waiting()).toEqual([]);
});

test('collector hỏng thì gửi lỗi lên để web báo đỏ', async () => {
  expect(await run('exit 1')).toBe(1);
  expect(received[0].posts).toEqual([]);
  expect(received[0].errors).toHaveLength(1);
});

test('file bị máy chủ từ chối không chặn các lần sau', async () => {
  reply = 400;
  expect(await run(posts('1'))).toBe(1);
  expect(waiting()[0]).toEndWith('.bad');
  reply = 204;
  expect(await run(posts('2'))).toBe(0);
});
