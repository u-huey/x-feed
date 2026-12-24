package main

import (
	"cmp"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/u-huey/x-feed/api/server"
	"github.com/u-huey/x-feed/api/store"
)

func main() {
	token := os.Getenv("XFEED_TOKEN")
	if token == "" {
		log.Fatal("thiếu XFEED_TOKEN")
	}
	s, err := store.Open(cmp.Or(os.Getenv("XFEED_DB"), "x-feed.db"))
	if err != nil {
		log.Fatal(err)
	}
	defer s.Close()

	handler := server.New(s, token)
	if dir := os.Getenv("XFEED_WEB"); dir != "" {
		root := http.NewServeMux()
		root.Handle("/api/", handler)
		root.Handle("/", http.FileServer(http.Dir(dir)))
		handler = root
	}

	httpServer := &http.Server{
		Addr:              cmp.Or(os.Getenv("XFEED_ADDR"), "127.0.0.1:8080"),
		Handler:           handler,
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       time.Minute,
	}
	log.Printf("nghe ở %s", httpServer.Addr)
	log.Fatal(httpServer.ListenAndServe())
}
