package server

import (
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"net/url"
	"slices"
	"strconv"
	"time"

	"github.com/u-huey/x-feed/api/store"
)

func addReadRoutes(mux *http.ServeMux, s *store.Store) {
	mux.HandleFunc("GET /api/posts", func(w http.ResponseWriter, r *http.Request) {
		filter, err := parseFilter(r.URL.Query())
		if err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		posts, total, err := s.List(r.Context(), filter)
		respond(w, map[string]any{"posts": posts, "total": total, "page": filter.Page, "page_size": store.PageSize}, err)
	})
	mux.HandleFunc("GET /api/authors", func(w http.ResponseWriter, r *http.Request) {
		authors, err := s.Authors(r.Context())
		respond(w, authors, err)
	})
	mux.HandleFunc("GET /api/news", func(w http.ResponseWriter, r *http.Request) {
		news, err := s.LatestNews(r.Context())
		respond(w, news, err)
	})
	mux.HandleFunc("GET /api/runs/latest", func(w http.ResponseWriter, r *http.Request) {
		run, err := s.LatestRun(r.Context())
		respond(w, run, err)
	})
	mux.HandleFunc("PATCH /api/posts/{id}", setLabel(s))
}

func setLabel(s *store.Store) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var body struct {
			Label *string `json:"label"`
		}
		err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1024)).Decode(&body)
		if err != nil || body.Label != nil && *body.Label != "keep" && *body.Label != "drop" {
			http.Error(w, `label phải là "keep", "drop" hoặc null`, http.StatusBadRequest)
			return
		}
		err = s.SetLabel(r.Context(), r.PathValue("id"), body.Label)
		switch {
		case errors.Is(err, store.ErrNoPost):
			http.Error(w, err.Error(), http.StatusNotFound)
		case err != nil:
			log.Printf("đánh dấu thất bại: %v", err)
			http.Error(w, "không lưu được", http.StatusInternalServerError)
		default:
			w.WriteHeader(http.StatusNoContent)
		}
	}
}

func parseFilter(values url.Values) (store.Filter, error) {
	filter := store.Filter{
		Query: values.Get("q"), Author: values.Get("author"),
		Type: values.Get("type"), Label: values.Get("label"), Page: 1,
	}
	if !slices.Contains([]string{"", "repost", "original"}, filter.Type) {
		return filter, fmt.Errorf("type không hợp lệ: %q", filter.Type)
	}
	if !slices.Contains([]string{"", "none", "keep", "drop"}, filter.Label) {
		return filter, fmt.Errorf("label không hợp lệ: %q", filter.Label)
	}
	if text := values.Get("page"); text != "" {
		page, err := strconv.Atoi(text)
		if err != nil || page < 1 || page > 100000 {
			return filter, fmt.Errorf("page không hợp lệ: %q", text)
		}
		filter.Page = page
	}
	for name, target := range map[string]*string{"from": &filter.From, "to": &filter.To} {
		text := values.Get(name)
		if text == "" {
			continue
		}
		at, err := time.Parse(time.RFC3339, text)
		if err != nil {
			return filter, fmt.Errorf("%s phải theo RFC3339: %q", name, text)
		}
		*target = at.UTC().Format("2006-01-02T15:04:05.000Z")
	}
	return filter, nil
}

func respond(w http.ResponseWriter, value any, err error) {
	if err != nil {
		log.Printf("đọc thất bại: %v", err)
		http.Error(w, "không đọc được", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(value); err != nil {
		log.Printf("gửi thất bại: %v", err)
	}
}
