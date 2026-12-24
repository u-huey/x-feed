package server

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"slices"
	"strings"
	"testing"
	"time"

	"github.com/u-huey/x-feed/api/store"
)

func seeded(t *testing.T) http.Handler {
	t.Helper()
	s, err := store.Open(filepath.Join(t.TempDir(), "test.db"))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { s.Close() })
	err = s.Save(context.Background(), store.Batch{Posts: []json.RawMessage{
		json.RawMessage(`{"id":"1","url":"u1","author":"mai","text":"giảm 80% dung lượng","posted_at":"2026-01-01T00:00:00.000Z"}`),
		json.RawMessage(`{"id":"2","url":"u2","author":"binh","text":"giảm 800 dòng","posted_at":"2026-01-02T00:00:00.000Z","reposted_by":"mai"}`),
	}}, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	return New(s, "t")
}

func call(handler http.Handler, method, target, body string) *httptest.ResponseRecorder {
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, httptest.NewRequest(method, target, strings.NewReader(body)))
	return response
}

func ids(t *testing.T, handler http.Handler, query string) []string {
	t.Helper()
	var page struct{ Posts []struct{ ID string } }
	if err := json.Unmarshal(call(handler, "GET", "/api/posts?"+query, "").Body.Bytes(), &page); err != nil {
		t.Fatal(query, err)
	}
	found := []string{}
	for _, post := range page.Posts {
		found = append(found, post.ID)
	}
	return found
}

func TestFiltersAndLabels(t *testing.T) {
	handler := seeded(t)
	if got := call(handler, "PATCH", "/api/posts/1", `{"label":"keep"}`).Code; got != http.StatusNoContent {
		t.Fatal("label", got)
	}
	for query, want := range map[string][]string{
		"":                                 {"2", "1"},
		"q=80%25":                          {"1"},
		"author=binh":                      {"2"},
		"type=repost":                      {"2"},
		"type=original":                    {"1"},
		"label=keep":                       {"1"},
		"label=none":                       {"2"},
		"from=2026-01-02T07:00:00%2B07:00": {"2"},
		"to=2026-01-01T12:00:00Z":          {"1"},
		"page=2":                           {},
	} {
		if got := ids(t, handler, query); !slices.Equal(got, want) {
			t.Errorf("%q: got %v, want %v", query, got, want)
		}
	}
	for _, bad := range []struct {
		method, target, body string
		status               int
	}{
		{"PATCH", "/api/posts/1", `{"label":"maybe"}`, http.StatusBadRequest},
		{"PATCH", "/api/posts/9", `{"label":"keep"}`, http.StatusNotFound},
		{"GET", "/api/posts?label=x", "", http.StatusBadRequest},
	} {
		if got := call(handler, bad.method, bad.target, bad.body).Code; got != bad.status {
			t.Errorf("%s %s: %d, want %d", bad.method, bad.target, got, bad.status)
		}
	}
}
