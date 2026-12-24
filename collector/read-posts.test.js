import { expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import readPosts from './read-posts.js';

const read = (html) => {
  const { document } = new Window();
  document.body.innerHTML = html;
  return readPosts([...document.querySelectorAll('article')]);
};

const stamp = (author, id) =>
  `<a href="/${author}/status/${id}"><time datetime="2026-01-02T03:04:05.000Z">Jan 2</time></a>`;

test('bài thường giữ đủ chữ, số đếm và link', () => {
  const [post] = read(`<article>${stamp('mai', 11)}
    <div data-testid="tweetText">ra bản mới <a href="https://t.co/abc">example.com</a></div>
    <div role="group" aria-label="1 reply, 12 reposts, 1345 likes, 2 bookmarks"></div></article>`);

  expect(post).toMatchObject({
    id: '11', author: 'mai', url: 'https://x.com/mai/status/11', posted_at: '2026-01-02T03:04:05.000Z',
    replies: 1, reposts: 12, likes: 1345, links: ['https://t.co/abc'], reposted_by: null, quoted: null, truncated: false,
  });
  expect(post.text).toContain('ra bản mới');
});

test('repost ghi người đăng lại, không đổi tác giả', () => {
  const [post] = read(`<article><a href="/binh"><span data-testid="socialContext">Bình reposted</span></a>
    ${stamp('mai', 12)}</article>`);

  expect(post).toMatchObject({ author: 'mai', reposted_by: 'binh' });
});

test('chữ của bài được trích không lẫn vào chữ của bài chính', () => {
  const [post] = read(`<article>${stamp('mai', 13)}
    <div role="link"><time datetime="2025-01-01T00:00:00.000Z"></time><div data-testid="tweetText">bài gốc</div></div></article>`);

  expect(post).toMatchObject({ id: '13', text: '', quoted: 'bài gốc' });
});

test('quảng cáo không có giờ đăng thì bỏ', () => {
  expect(read('<article><div data-testid="tweetText">mua ngay</div></article>')).toEqual([]);
});

test('bài bị cắt được đánh dấu để lấy lại đủ chữ', () => {
  const [post] = read(`<article>${stamp('mai', 14)}<div data-testid="tweetText">dài…</div>
    <button data-testid="tweet-text-show-more-link">Show more</button></article>`);

  expect(post.truncated).toBe(true);
});

test('emoji và xuống dòng không bị mất', () => {
  const [post] = read(`<article>${stamp('mai', 15)}<div data-testid="tweetText"><span>ra mắt </span><img alt="🚀"><br><span>hôm nay</span></div></article>`);

  expect(post.text).toBe('ra mắt 🚀\nhôm nay');
});
