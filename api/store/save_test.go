package store

import (
	"context"
	"encoding/json"
	"fmt"
	"path/filepath"
	"testing"
	"time"
)

func openTemp(t *testing.T) *Store {
	t.Helper()
	s, err := Open(filepath.Join(t.TempDir(), "test.db"))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { s.Close() })
	return s
}

func batch(text string, likes int, truncated bool) Batch {
	raw := fmt.Sprintf(`{"id":"1","url":"https://x.com/mai/status/1","author":"mai","text":%q,"posted_at":"2026-01-02T03:04:05.000Z","likes":%d,"truncated":%t}`, text, likes, truncated)
	return Batch{Posts: []json.RawMessage{json.RawMessage(raw)}}
}

func save(t *testing.T, s *Store, b Batch, at time.Time) {
	t.Helper()
	if err := s.Save(context.Background(), b, at); err != nil {
		t.Fatal(err)
	}
}

func TestSavingAgainUpdatesCountsAndKeepsWhatTheReaderDid(t *testing.T) {
	s := openTemp(t)
	first := time.Date(2026, 1, 2, 4, 0, 0, 0, time.UTC)
	save(t, s, batch("đủ chữ", 1, false), first)
	if _, err := s.db.Exec(`UPDATE posts SET label = 'keep'`); err != nil {
		t.Fatal(err)
	}
	save(t, s, batch("đủ…", 9, true), first.Add(3*time.Hour))

	var rows, likes int
	var text, label, firstSeen string
	var truncated bool
	err := s.db.QueryRow(`SELECT count(*), likes, text, label, first_seen, truncated FROM posts`).
		Scan(&rows, &likes, &text, &label, &firstSeen, &truncated)
	if err != nil {
		t.Fatal(err)
	}
	got := fmt.Sprint(rows, likes, text, label, firstSeen, truncated)
	want := fmt.Sprint(1, 9, "đủ chữ", "keep", "2026-01-02T04:00:00.000Z", false)
	if got != want {
		t.Fatalf("got %s, want %s", got, want)
	}
}

func TestABadPostSavesNothing(t *testing.T) {
	s := openTemp(t)
	b := batch("tốt", 1, false)
	b.Posts = append(b.Posts, json.RawMessage(`{"id":""}`))
	if err := s.Save(context.Background(), b, time.Now()); err == nil {
		t.Fatal("want error")
	}

	var rows int
	if err := s.db.QueryRow(`SELECT (SELECT count(*) FROM posts) + (SELECT count(*) FROM runs)`).Scan(&rows); err != nil {
		t.Fatal(err)
	}
	if rows != 0 {
		t.Fatalf("saved %d rows", rows)
	}
}
