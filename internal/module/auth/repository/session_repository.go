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
	return s.db.WithContext(ctx).Create(&model).Error

}

func (s *SessionRepository) DeleteSession(ctx context.Context, id uuid.UUID) error {
	now := time.Now()
	res := s.db.WithContext(ctx).
		Model(&domain.SessionModel{}).
		Where("id = ?", id).
		Update("revoked_at", &now)

	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return gorm.ErrRecordNotFound
	}
	return nil
}

func (s *SessionRepository) GetSessionByID(ctx context.Context, session *domain.Session) error {
	var model domain.SessionModel
	id := session.ID

	err := s.db.WithContext(ctx).Where("id = ?", id).Where("revoked_at IS NULL").First(&model).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return domain.ErrSessionNotFound
		}
		return err
	}
	return nil
}

func (s *SessionRepository) GetSessionByPhone(ctx context.Context, session *domain.Session) error {

	var model domain.SessionModel
	phone := session.Phone

	err := s.db.WithContext(ctx).Where("phone = ?", phone).Where("revoked_at IS NULL").First(&model).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return domain.ErrSessionNotFound
		}
		return err
	}
	model.ToDomain(session)

	return nil
}
