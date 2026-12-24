package store

import (
	"context"
	"errors"
)

var ErrNoPost = errors.New("không có bài này")

func (s *Store) SetLabel(ctx context.Context, id string, label *string) error {
	result, err := s.db.ExecContext(ctx, `UPDATE posts SET label = ? WHERE id = ?`, label, id)
	if err != nil {
		return err
	}
	changed, err := result.RowsAffected()
	if err == nil && changed == 0 {
		return ErrNoPost
	}
	return err
}
