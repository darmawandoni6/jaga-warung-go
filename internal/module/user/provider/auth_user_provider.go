package provider

import (
	"context"
	"jaga-warung-go/internal/module/user/domain"

	"gorm.io/gorm"
)

type UserProvider interface {
	GetUserByPhone(ctx context.Context, phone string) (*domain.UserModel, error)
}

type auth_provider struct {
	repo domain.UserRepository
	db   *gorm.DB
}

func NewProvider(repo domain.UserRepository, db *gorm.DB) UserProvider {
	return &auth_provider{repo: repo, db: db}
}

func (p *auth_provider) GetUserByPhone(ctx context.Context, phone string) (*domain.UserModel, error) {
	return p.repo.GetUserByPhone(ctx, phone)
}
