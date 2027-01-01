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

func (s *SessionRepository) RevokeSessionsByPhone(ctx context.Context, phone string) error {
	now := time.Now()
	return s.db.WithContext(ctx).
		Model(&domain.SessionModel{}).
		Where("phone = ? AND revoked_at IS NULL", phone).
		Update("revoked_at", &now).Error
}

func (s *SessionRepository) RotateRefreshToken(ctx context.Context, id uuid.UUID, oldHash, newHash string, expiresAt time.Time) error {
	return s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		res := tx.Model(&domain.SessionModel{}).
			Where("id = ? AND refresh_token_hash = ? AND revoked_at IS NULL AND expires_at > now()", id, oldHash).
			Updates(map[string]any{
				"refresh_token_hash": newHash,
				"expires_at":         expiresAt,
			})
		if res.Error != nil {
			return res.Error
		}
		if res.RowsAffected == 0 {
			return domain.ErrRefreshTokenInvalid
		}

		used := &domain.UsedRefreshTokenModel{
			TokenHash: oldHash,
			SessionID: id,
			UsedAt:    time.Now().UTC(),
		}
		if err := tx.Create(used).Error; err != nil {
			if errors.Is(err, gorm.ErrDuplicatedKey) {
				return domain.ErrRefreshTokenInvalid
			}
			return err
		}
		return nil
	})
}

func (s *SessionRepository) IsRefreshTokenUsed(ctx context.Context, tokenHash string) (bool, error) {
	var count int64
	if err := s.db.WithContext(ctx).
		Model(&domain.UsedRefreshTokenModel{}).
		Where("token_hash = ?", tokenHash).
		Count(&count).Error; err != nil {
		return false, err
	}
	return count > 0, nil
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
