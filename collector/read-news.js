function readNews(items) {
  return items.map((item) => {
    const [title, meta = ''] = item.innerText.split('\n').filter(Boolean);
    return { id: item.dataset.testid.replace('news_sidebar_article_', ''), title, meta };
  });
}
