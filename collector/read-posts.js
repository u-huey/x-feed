function readPosts(articles) {
  const outsideQuote = (article, selector) =>
    [...article.querySelectorAll(selector)].find((element) => !element.closest('[role="link"]'));
  const readText = (node) => {
    if (node.nodeType === 3) return node.textContent;
    if (node.nodeName === 'IMG') return node.getAttribute('alt') ?? '';
    if (node.nodeName === 'BR') return '\n';
    return [...node.childNodes].map(readText).join('');
  };
  const count = (label, unit) => Number(label.match(new RegExp(`(\\d+) ${unit}`))?.[1] ?? 0);

  return articles.flatMap((article) => {
    const time = article.querySelector('a[href*="/status/"] time');
    const match = time?.closest('a').getAttribute('href').match(/^\/([^/]+)\/status\/(\d+)/);
    if (!match) return [];
    const [, author, id] = match;
    const context = article.querySelector('[data-testid="socialContext"]');
    const reposter = context?.textContent.includes('reposted') ? context.closest('a') : null;
    const counts = article.querySelector('[role="group"]')?.getAttribute('aria-label') ?? '';
    const text = outsideQuote(article, '[data-testid="tweetText"]');
    const quoted = article.querySelector('[role="link"] [data-testid="tweetText"]');
    const links = article.querySelectorAll('[data-testid="tweetText"] a[href^="http"], [data-testid="card.wrapper"] a[href^="http"]');

    return [{
      id,
      url: `https://x.com/${author}/status/${id}`,
      author,
      text: text ? readText(text) : '',
      quoted: quoted ? readText(quoted) : null,
      posted_at: time.getAttribute('datetime'),
      reposted_by: reposter?.getAttribute('href').slice(1) ?? null,
      is_reply: /Replying to/.test(article.textContent),
      replies: count(counts, 'repl(?:y|ies)'),
      reposts: count(counts, 'reposts?'),
      likes: count(counts, 'likes?'),
      links: [...new Set([...links].map((link) => link.getAttribute('href')))],
      truncated: Boolean(outsideQuote(article, '[data-testid="tweet-text-show-more-link"]')),
    }];
  });
}

if (typeof module !== 'undefined') module.exports = readPosts;
