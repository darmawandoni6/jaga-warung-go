package domain

import (
	"context"
	"jaga-warung-go/internal/shared/apperr"
	"time"

	"github.com/google/uuid"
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
	CreateSession(ctx context.Context, session *SessionModel) error
	GetSessionByID(ctx context.Context, id uuid.UUID) (*SessionModel, error)
	GetSessionByPhone(ctx context.Context, phone string) (*SessionModel, error)
	DeleteSession(ctx context.Context, id uuid.UUID) error
}
