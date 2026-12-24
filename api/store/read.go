package store

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"strings"
)

const PageSize = 50

type Saved struct {
	Post
	FirstSeen string  `json:"first_seen"`
	Label     *string `json:"label"`
}

type Filter struct {
	Query, Author, From, To, Type, Label string
	Page                                 int
}

type Author struct {
	Author string `json:"author"`
	Unseen int    `json:"unseen"`
}

type Run struct {
	RanAt     string `json:"ran_at"`
	PostCount int    `json:"post_count"`
	Error     string `json:"error"`
}

func (f Filter) where() (string, []any) {
	clauses, args := []string{"1 = 1"}, []any{}
	add := func(clause string, values ...any) {
		clauses, args = append(clauses, clause), append(args, values...)
	}
	if f.Query != "" {
		pattern := "%" + strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`).Replace(f.Query) + "%"
		add(`(text LIKE ? ESCAPE '\' OR quoted LIKE ? ESCAPE '\' OR author LIKE ? ESCAPE '\')`, pattern, pattern, pattern)
	}
	if f.Author != "" {
		add("author = ?", f.Author)
	}
	if f.From != "" {
		add("posted_at >= ?", f.From)
	}
	if f.To != "" {
		add("posted_at <= ?", f.To)
	}
	switch f.Type {
	case "repost":
		add("reposted_by IS NOT NULL")
	case "original":
		add("reposted_by IS NULL")
	}
	switch f.Label {
	case "none":
		add("label IS NULL")
	case "keep", "drop":
		add("label = ?", f.Label)
	}
	return " WHERE " + strings.Join(clauses, " AND "), args
}

func (s *Store) List(ctx context.Context, f Filter) ([]Saved, int, error) {
	where, args := f.where()
	var total int
	if err := s.db.QueryRowContext(ctx, "SELECT count(*) FROM posts"+where, args...).Scan(&total); err != nil {
		return nil, 0, err
	}
	posts, err := query(ctx, s.db, func(rows *sql.Rows) (p Saved, err error) {
		var links string
		err = rows.Scan(&p.ID, &p.URL, &p.Author, &p.Text, &p.Quoted, &p.PostedAt, &p.RepostedBy, &p.IsReply,
			&p.Replies, &p.Reposts, &p.Likes, &links, &p.Truncated, &p.FirstSeen, &p.Label)
		if err != nil {
			return p, err
		}
		return p, json.Unmarshal([]byte(links), &p.Links)
	}, `SELECT id, url, author, text, quoted, posted_at, reposted_by, is_reply, replies, reposts, likes, links, truncated, first_seen, label
		FROM posts`+where+` ORDER BY posted_at DESC, id DESC LIMIT ? OFFSET ?`,
		append(args, PageSize, (max(f.Page, 1)-1)*PageSize)...)
	return posts, total, err
}

func (s *Store) Authors(ctx context.Context) ([]Author, error) {
	return query(ctx, s.db, func(rows *sql.Rows) (a Author, err error) {
		return a, rows.Scan(&a.Author, &a.Unseen)
	}, `SELECT author, count(*) FILTER (WHERE label IS NULL) AS unseen FROM posts GROUP BY author ORDER BY unseen DESC, author`)
}

func (s *Store) LatestNews(ctx context.Context) ([]News, error) {
	return query(ctx, s.db, func(rows *sql.Rows) (n News, err error) {
		return n, rows.Scan(&n.ID, &n.Title, &n.Meta)
	}, `SELECT id, title, meta FROM news WHERE last_seen = (SELECT max(last_seen) FROM news) ORDER BY rowid`)
}

func (s *Store) LatestRun(ctx context.Context) (*Run, error) {
	var run Run
	err := s.db.QueryRowContext(ctx, `SELECT ran_at, post_count, error FROM runs ORDER BY id DESC LIMIT 1`).
		Scan(&run.RanAt, &run.PostCount, &run.Error)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, nil
	}
	return &run, err
}

func query[T any](ctx context.Context, db *sql.DB, scan func(*sql.Rows) (T, error), statement string, args ...any) ([]T, error) {
	rows, err := db.QueryContext(ctx, statement, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	items := []T{}
	for rows.Next() {
		item, err := scan(rows)
		if err != nil {
			return nil, err
		}
		items = append(items, item)
	}
	return items, rows.Err()
}
