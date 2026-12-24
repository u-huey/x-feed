package store

import (
	"database/sql"

	_ "modernc.org/sqlite"
)

const schema = `
CREATE TABLE IF NOT EXISTS posts (
	id TEXT PRIMARY KEY,
	url TEXT NOT NULL,
	author TEXT NOT NULL,
	text TEXT NOT NULL,
	quoted TEXT,
	posted_at TEXT NOT NULL,
	reposted_by TEXT,
	is_reply INTEGER NOT NULL,
	replies INTEGER NOT NULL,
	reposts INTEGER NOT NULL,
	likes INTEGER NOT NULL,
	links TEXT NOT NULL,
	truncated INTEGER NOT NULL,
	raw TEXT NOT NULL,
	first_seen TEXT NOT NULL,
	label TEXT CHECK (label IN ('keep', 'drop'))
);
CREATE TABLE IF NOT EXISTS news (
	id TEXT PRIMARY KEY,
	title TEXT NOT NULL,
	meta TEXT NOT NULL,
	first_seen TEXT NOT NULL,
	last_seen TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS runs (
	id INTEGER PRIMARY KEY,
	ran_at TEXT NOT NULL,
	post_count INTEGER NOT NULL,
	error TEXT NOT NULL
);
`

type Store struct {
	db *sql.DB
}

func Open(path string) (*Store, error) {
	db, err := sql.Open("sqlite", "file:"+path+"?_pragma=busy_timeout(5000)&_pragma=journal_mode(WAL)")
	if err != nil {
		return nil, err
	}
	db.SetMaxOpenConns(1)
	if _, err := db.Exec(schema); err != nil {
		db.Close()
		return nil, err
	}
	return &Store{db: db}, nil
}

func (s *Store) Close() error {
	return s.db.Close()
}
