package domain

import (
	"context"
	"jaga-warung-go/internal/shared/apperr"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

const (
	TokenTypeAccess  = "access"
	TokenTypeRefresh = "refresh"
)

type Session struct {
	ID               uuid.UUID
	Phone            string
	RefreshTokenHash string
	ExpiresAt        time.Time
	RevokedAt        *time.Time
	CreatedAt        time.Time
	UpdatedAt        time.Time
}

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

type UsedRefreshTokenModel struct {
	TokenHash string    `gorm:"primaryKey"`
	SessionID uuid.UUID `gorm:"type:uuid;not null;index"`
	UsedAt    time.Time
}

func (UsedRefreshTokenModel) TableName() string {
	return "used_refresh_tokens"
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

func (m *SessionModel) FromDomain(session *Session) {
	m.ID = session.ID
	m.Phone = session.Phone
	m.RefreshTokenHash = session.RefreshTokenHash
	m.ExpiresAt = session.ExpiresAt
	m.RevokedAt = session.RevokedAt
	m.CreatedAt = session.CreatedAt
	m.UpdatedAt = session.UpdatedAt
}

func (m *SessionModel) ToDomain(session *Session) {
	session.ID = m.ID
	session.Phone = m.Phone
	session.RefreshTokenHash = m.RefreshTokenHash
	session.ExpiresAt = m.ExpiresAt
	session.RevokedAt = m.RevokedAt
	session.CreatedAt = m.CreatedAt
	session.UpdatedAt = m.UpdatedAt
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

type TokenInput struct {
	Phone     string
	SessionID uuid.UUID
}

type AccessClaims struct {
	Phone     string
	SessionID uuid.UUID
}

type RefreshClaims struct {
	Phone     string
	SessionID uuid.UUID
}

type AuthSession struct {
	Phone     string
	SessionID uuid.UUID
}

type GeneratedToken struct {
	AccessToken           string
	RefreshToken          string
	AccessTokenExpiredAt  time.Time
	RefreshTokenExpiredAt time.Time
}

type SessionRepository interface {
	CreateSession(ctx context.Context, session *Session) error
	GetSessionByID(ctx context.Context, id uuid.UUID) (*Session, error)
	GetSessionByPhone(ctx context.Context, phone string) (*Session, error)
	DeleteSession(ctx context.Context, id uuid.UUID) error
	RevokeSessionsByPhone(ctx context.Context, phone string) error
	RotateRefreshToken(ctx context.Context, id uuid.UUID, oldHash, newHash string, expiresAt time.Time) error
	IsRefreshTokenUsed(ctx context.Context, tokenHash string) (bool, error)
}
