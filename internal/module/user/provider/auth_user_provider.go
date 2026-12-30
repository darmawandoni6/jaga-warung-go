package provider

import (
	"context"
	"jaga-warung-go/internal/module/user/domain"
)

type UserProvider interface {
	GetUserByPhone(ctx context.Context, phone string) (*domain.UserModel, error)
}

type auth_provider struct {
	repo domain.UserRepository
}

func NewProvider(repo domain.UserRepository) UserProvider {
	return &auth_provider{repo: repo}
}

func (p *auth_provider) GetUserByPhone(ctx context.Context, phone string) (*domain.UserModel, error) {
	return p.repo.GetUserByPhone(ctx, phone)
}
