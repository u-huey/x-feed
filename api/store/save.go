package store

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"time"
)

const timeFormat = "2006-01-02T15:04:05.000Z"

var ErrBadBatch = errors.New("dữ liệu gửi lên sai")

type Batch struct {
	Posts  []json.RawMessage `json:"posts"`
	News   []News            `json:"news"`
	Errors []string          `json:"errors"`
}

type News struct {
	ID    string `json:"id"`
	Title string `json:"title"`
	Meta  string `json:"meta"`
}

type Post struct {
	ID         string   `json:"id"`
	URL        string   `json:"url"`
	Author     string   `json:"author"`
	Text       string   `json:"text"`
	Quoted     *string  `json:"quoted"`
	PostedAt   string   `json:"posted_at"`
	RepostedBy *string  `json:"reposted_by"`
	IsReply    bool     `json:"is_reply"`
	Replies    int      `json:"replies"`
	Reposts    int      `json:"reposts"`
	Likes      int      `json:"likes"`
	Links      []string `json:"links"`
	Truncated  bool     `json:"truncated"`
}

const savePost = `
INSERT INTO posts (id, url, author, text, quoted, posted_at, reposted_by, is_reply, replies, reposts, likes, links, truncated, raw, first_seen)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
ON CONFLICT (id) DO UPDATE SET
	text = CASE WHEN excluded.truncated AND NOT posts.truncated THEN posts.text ELSE excluded.text END,
	links = CASE WHEN excluded.truncated AND NOT posts.truncated THEN posts.links ELSE excluded.links END,
	raw = CASE WHEN excluded.truncated AND NOT posts.truncated THEN posts.raw ELSE excluded.raw END,
	truncated = posts.truncated AND excluded.truncated,
	quoted = excluded.quoted,
	reposted_by = COALESCE(posts.reposted_by, excluded.reposted_by),
	replies = excluded.replies,
	reposts = excluded.reposts,
	likes = excluded.likes
`

const saveNews = `
INSERT INTO news (id, title, meta, first_seen, last_seen) VALUES (?, ?, ?, ?, ?)
ON CONFLICT (id) DO UPDATE SET title = excluded.title, meta = excluded.meta, last_seen = excluded.last_seen
`

func (s *Store) Save(ctx context.Context, batch Batch, at time.Time) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	now := at.UTC().Format(timeFormat)
	for _, raw := range batch.Posts {
		if err := insertPost(ctx, tx, raw, now); err != nil {
			return err
		}
	}
	for _, news := range batch.News {
		if _, err := tx.ExecContext(ctx, saveNews, news.ID, news.Title, news.Meta, now, now); err != nil {
			return err
		}
	}
	if _, err := tx.ExecContext(ctx, `INSERT INTO runs (ran_at, post_count, error) VALUES (?, ?, ?)`,
		now, len(batch.Posts), strings.Join(batch.Errors, "\n")); err != nil {
		return err
	}
	return tx.Commit()
}

func insertPost(ctx context.Context, tx *sql.Tx, raw json.RawMessage, now string) error {
	var p Post
	if err := json.Unmarshal(raw, &p); err != nil {
		return fmt.Errorf("%w: bài không đọc được: %v", ErrBadBatch, err)
	}
	if p.ID == "" || p.URL == "" || p.Author == "" || p.PostedAt == "" {
		return fmt.Errorf("%w: bài thiếu id, url, author hoặc posted_at: %q", ErrBadBatch, p.URL)
	}
	links, err := json.Marshal(append([]string{}, p.Links...))
	if err != nil {
		return err
	}
	_, err = tx.ExecContext(ctx, savePost, p.ID, p.URL, p.Author, p.Text, p.Quoted, p.PostedAt, p.RepostedBy,
		p.IsReply, p.Replies, p.Reposts, p.Likes, string(links), p.Truncated, string(raw), now)
	return err
}
