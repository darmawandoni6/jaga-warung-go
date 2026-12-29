package service

import (
	"context"
	"errors"
	"jaga-warung-go/internal/module/auth/domain"
	"jaga-warung-go/internal/module/auth/dto"
	"jaga-warung-go/internal/module/auth/repository"
	"jaga-warung-go/internal/module/user/provider"

	"gorm.io/gorm"
)

type SessionService struct {
	UserProvider provider.UserProvider
	Repository   repository.SessionRepository
	hasher       PasswordHasher
}

func NewSessionService(userProvider provider.UserProvider, repository repository.SessionRepository, hasher PasswordHasher) *SessionService {
	return &SessionService{
		UserProvider: userProvider,
		Repository:   repository,
		hasher:       hasher,
	}
}

func (s *SessionService) Login(ctx context.Context, phone, password string) (*dto.LoginResponse, error) {
	//check user exists

	user, err := s.UserProvider.GetUserByPhone(ctx, phone)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, domain.ErrInvalidCredentials
		}
		return nil, err
	}
	if err := s.hasher.Compare(user.PasswordHash, password); err != nil {
		return nil, domain.ErrInvalidCredentials
	}

	res := &dto.LoginResponse{
		AccessToken:  "",
		RefreshToken: "",
	}
	return res, nil
}
