package repository

import (
	"context"
	"errors"
	"jaga-warung-go/internal/module/auth/domain"
	"time"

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

func (s *SessionRepository) CreateSession(ctx context.Context, session *domain.Session) error {
	var model domain.SessionModel
	model.FromDomain(session)
	if err := s.db.WithContext(ctx).Create(&model).Error; err != nil {
		return err
	}
	session.ID = model.ID
	session.CreatedAt = model.CreatedAt
	session.UpdatedAt = model.UpdatedAt
	return nil
}

func (s *SessionRepository) DeleteSession(ctx context.Context, id uuid.UUID) error {
	now := time.Now()
	res := s.db.WithContext(ctx).
		Model(&domain.SessionModel{}).
		Where("id = ? AND revoked_at IS NULL", id).
		Update("revoked_at", &now)

	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return domain.ErrSessionNotFound
	}
	return nil
}

func (s *SessionRepository) GetSessionByID(ctx context.Context, id uuid.UUID) (*domain.Session, error) {
	var model domain.SessionModel
	if err := s.db.WithContext(ctx).
		Where("id = ? AND revoked_at IS NULL", id).
		First(&model).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, domain.ErrSessionNotFound
		}
		return nil, err
	}
	session := &domain.Session{}
	model.ToDomain(session)
	return session, nil
}

func (s *SessionRepository) GetSessionByPhone(ctx context.Context, phone string) (*domain.Session, error) {
	var model domain.SessionModel
	if err := s.db.WithContext(ctx).
		Where("phone = ? AND revoked_at IS NULL", phone).
		Order("created_at DESC").
		First(&model).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, domain.ErrSessionNotFound
		}
		return nil, err
	}
	session := &domain.Session{}
	model.ToDomain(session)
	return session, nil
}
