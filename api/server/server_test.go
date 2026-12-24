package server

import (
	"database/sql"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"

	"github.com/u-huey/x-feed/api/store"
)

const body = `{"posts":[{"id":"1","url":"https://x.com/mai/status/1","author":"mai","posted_at":"2026-01-02T03:04:05.000Z"}],"news":[],"errors":[]}`

func TestIngestSavesOnlyWithTheRightToken(t *testing.T) {
	path := filepath.Join(t.TempDir(), "test.db")
	s, err := store.Open(path)
	if err != nil {
		t.Fatal(err)
	}
	defer s.Close()
	db, err := sql.Open("sqlite", path)
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	handler := New(s, "bí-mật")

	for _, step := range []struct {
		header       string
		status, rows int
	}{
		{"", http.StatusUnauthorized, 0},
		{"Bearer sai", http.StatusUnauthorized, 0},
		{"Bearer bí-mật", http.StatusNoContent, 1},
	} {
		request := httptest.NewRequest(http.MethodPost, "/api/ingest", strings.NewReader(body))
		request.Header.Set("Authorization", step.header)
		response := httptest.NewRecorder()
		handler.ServeHTTP(response, request)

		var rows int
		if err := db.QueryRow(`SELECT count(*) FROM posts`).Scan(&rows); err != nil {
			t.Fatal(err)
		}
		if response.Code != step.status || rows != step.rows {
			t.Fatalf("header %q: status %d rows %d, want %d %d", step.header, response.Code, rows, step.status, step.rows)
		}
	}
}
