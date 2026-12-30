package repository

import (
	"context"
	"jaga-warung-go/internal/module/auth/domain"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

var _ domain.SessionRepository = (*SessionRepository)(nil)

type SessionRepository struct {
	db *gorm.DB
}

func NewSessionRepository(db *gorm.DB) domain.SessionRepository {
	return &SessionRepository{db: db}
}

func (s *SessionRepository) CreateSession(ctx context.Context, session *domain.SessionModel) error {
	return s.db.WithContext(ctx).Create(session).Error
}

func (s *SessionRepository) DeleteSession(ctx context.Context, id uuid.UUID) error {
	return s.db.WithContext(ctx).Where("id = ?", id).Delete(&domain.SessionModel{}).Error
}

func (s *SessionRepository) GetSessionByID(ctx context.Context, id uuid.UUID) (*domain.SessionModel, error) {
	panic("unimplemented")
}

func (s *SessionRepository) GetSessionByPhone(ctx context.Context, phone string) (*domain.SessionModel, error) {
	panic("unimplemented")
}
