package domain

import (
	"context"
	"jaga-warung-go/internal/shared/apperr"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type SessionModel struct {
	ID               uuid.UUID `gorm:"type:uuid;primaryKey"`
	Phone            string    `gorm:"type:varchar(15);not null;index"`
	RefreshTokenHash string    `gorm:"not null"`
	ExpiresAt        time.Time `gorm:"not null"`
	RevokedAt        *time.Time
	CreatedAt        time.Time
	UpdatedAt        time.Time
}

func (SessionModel) TableName() string {
	return "session"
}

func (s *SessionModel) BeforeCreate(*gorm.DB) error {
	if s.ID == uuid.Nil {
		id, err := uuid.NewV7()
		if err != nil {
			return err
		}
		s.ID = id
	}
	return nil
}

type Session struct {
	ID               uuid.UUID
	Phone            string
	RefreshTokenHash string
	ExpiresAt        time.Time
	RevokedAt        *time.Time
	CreatedAt        time.Time
	UpdatedAt        time.Time
}

var (
	ErrInvalidCredentials  = apperr.New(apperr.CodeUnauthorized, "nomor telepon atau password salah")
	ErrAccountInactive     = apperr.New(apperr.CodeForbidden, "akun tidak aktif")
	ErrInvalidToken        = apperr.New(apperr.CodeUnauthorized, "token tidak valid")
	ErrTokenExpired        = apperr.New(apperr.CodeUnauthorized, "token telah kedaluwarsa")
	ErrRefreshTokenInvalid = apperr.New(apperr.CodeUnauthorized, "refresh token tidak valid")
	ErrSessionNotFound     = apperr.New(apperr.CodeNotFound, "session tidak ditemukan")
	ErrSessionRevoked      = apperr.New(apperr.CodeUnauthorized, "session telah dicabut")
)

type GeneratedToken struct {
	AccessToken           string
	RefreshToken          string
	AccessTokenExpiredAt  time.Time
	RefreshTokenExpiredAt time.Time
}

type SessionRepository interface {
	CreateSession(ctx context.Context, session *Session) error
	GetSessionByID(ctx context.Context, session *Session) error
	GetSessionByPhone(ctx context.Context, session *Session) error
	DeleteSession(ctx context.Context, id uuid.UUID) error
}

func (session *SessionModel) FromDomain(payload *Session) {
	session.Phone = payload.Phone
	session.RefreshTokenHash = payload.RefreshTokenHash
	session.ExpiresAt = payload.ExpiresAt
}

func (session *SessionModel) ToDomain(payload *Session) {
	payload.Phone = session.Phone
	payload.RefreshTokenHash = session.RefreshTokenHash
	payload.ExpiresAt = session.ExpiresAt
}

func (session *Session) FromModel(model *SessionModel) {
	session.ID = model.ID
	session.RevokedAt = model.RevokedAt
	session.CreatedAt = model.CreatedAt
	session.UpdatedAt = model.UpdatedAt
}
