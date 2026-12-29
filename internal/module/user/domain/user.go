package domain

import (
	"context"
	"jaga-warung-go/internal/shared/apperr"
	"time"
)

type UserModel struct {
	Phone        string `gorm:"primaryKey;not null"`
	PasswordHash string `gorm:"not null"`
	Name         string
	StoreName    string
	StoreAddress string
	StorePhone   string
	StoreLogo    string
	CreatedAt    time.Time
	UpdatedAt    time.Time
}

func (UserModel) TableName() string {
	return "users"
}

var (
	ErrInvalidCredentials  = apperr.New(apperr.CodeUnauthorized, "email atau password salah")
	ErrAccountInactive     = apperr.New(apperr.CodeForbidden, "akun tidak aktif")
	ErrInvalidToken        = apperr.New(apperr.CodeUnauthorized, "token tidak valid")
	ErrTokenExpired        = apperr.New(apperr.CodeUnauthorized, "token telah kedaluwarsa")
	ErrRefreshTokenInvalid = apperr.New(apperr.CodeUnauthorized, "refresh token tidak valid")
	ErrSessionNotFound     = apperr.New(apperr.CodeNotFound, "session tidak ditemukan")
	ErrSessionRevoked      = apperr.New(apperr.CodeUnauthorized, "session telah dicabut")
)

type UserRepository interface {
	GetUserByPhone(ctx context.Context, phone string) (*UserModel, error)
}
