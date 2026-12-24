const LIMIT = 100;
const IDLE_ROUNDS = 5;
const FULL_TEXT_LIMIT = 30;
const POST = 'article[data-testid="tweet"]';

const page = await openTab('https://x.com/home', { background: false });
await page.locator(POST).first().waitFor({ timeout: 30000 });
await browse('cdp', 'Emulation.setFocusEmulationEnabled', '{"enabled":true}');

const clickFollowing = () => page.evaluate(() =>
  [...document.querySelectorAll('[role="tab"]')].find((tab) => /Following/.test(tab.innerText)).click());
const clickRecent = () => page.evaluate(() => {
  const item = [...document.querySelectorAll('#layers [role="menuitem"]')].find((entry) => entry.innerText.trim() === 'Recent');
  item?.click();
  return Boolean(item);
});

let sortedByRecent = false;
for (let attempt = 0; attempt < 3 && !sortedByRecent; attempt++) {
  await clickFollowing();
  await page.wait(1500);
  sortedByRecent = await clickRecent();
}
if (!sortedByRecent) throw new Error('không chuyển được Following sang Recent');
await page.wait(3000);

const posts = new Map();
for (let idle = 0; posts.size < LIMIT && idle < IDLE_ROUNDS; ) {
  const before = posts.size;
  for (const post of await page.locator(POST).evaluateAll(readPosts)) posts.set(post.id, post);
  idle = posts.size === before ? idle + 1 : 0;
  await page.evaluate(() => window.scrollBy(0, innerHeight * 0.9));
  await page.wait(1500);
}
if (posts.size === 0) throw new Error('không lấy được bài nào');

const errors = [];
let failuresInRow = 0;
const news = await page.locator('[data-testid^="news_sidebar_article_"]').evaluateAll(readNews);
if (news.length === 0) errors.push('không đọc được Today\'s News');

const cut = [...posts.values()].slice(0, LIMIT).filter((entry) => entry.truncated);
for (const post of cut.slice(0, FULL_TEXT_LIMIT)) {
  if (failuresInRow === 3) break;
  try {
    await withTab(post.url, async (detail) => {
      await detail.locator(POST).first().waitFor({ timeout: 20000 });
      const full = (await detail.locator(POST).evaluateAll(readPosts)).find((entry) => entry.id === post.id);
      if (full?.text.length > post.text.length) Object.assign(post, { text: full.text, truncated: false });
    });
    failuresInRow = 0;
  } catch (error) {
    failuresInRow++;
    errors.push(`${post.url}: ${error.message}`);
  }
}
const stillCut = cut.filter((entry) => entry.truncated).length;
if (stillCut > 0) errors.push(`${stillCut} bài còn bị cắt`);
console.log(`bài bị cắt: ${cut.length}, còn lại: ${stillCut}`);

return { posts: [...posts.values()].slice(0, LIMIT), news, errors };
