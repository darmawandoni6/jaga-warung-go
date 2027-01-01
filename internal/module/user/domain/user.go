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
	ErrUserNotFound       = apperr.New(apperr.CodeNotFound, "pengguna tidak ditemukan")
	ErrInvalidOldPassword = apperr.New(apperr.CodeInvalidInput, "password lama salah")
)

type UserRepository interface {
	GetUserByPhone(ctx context.Context, phone string) (*UserModel, error)
	UpdateUser(ctx context.Context, user *UserModel) error
}
