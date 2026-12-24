package server

import (
	"crypto/subtle"
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"time"

	"github.com/u-huey/x-feed/api/store"
)

const maxBody = 5 << 20

func New(s *store.Store, token string) http.Handler {
	mux := http.NewServeMux()
	mux.Handle("POST /api/ingest", requireToken(token, ingest(s)))
	addReadRoutes(mux, s)
	return mux
}

func requireToken(token string, next http.Handler) http.Handler {
	want := []byte("Bearer " + token)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if subtle.ConstantTimeCompare([]byte(r.Header.Get("Authorization")), want) != 1 {
			http.Error(w, "sai token", http.StatusUnauthorized)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func ingest(s *store.Store) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		var batch store.Batch
		if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody)).Decode(&batch); err != nil {
			http.Error(w, "JSON không đọc được", http.StatusBadRequest)
			return
		}
		err := s.Save(r.Context(), batch, time.Now())
		switch {
		case errors.Is(err, store.ErrBadBatch):
			http.Error(w, err.Error(), http.StatusBadRequest)
		case err != nil:
			log.Printf("lưu thất bại: %v", err)
			http.Error(w, "không lưu được", http.StatusInternalServerError)
		default:
			w.WriteHeader(http.StatusNoContent)
		}
	}
}
