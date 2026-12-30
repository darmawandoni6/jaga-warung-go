package service

import (
	"context"
	"errors"
	"jaga-warung-go/internal/module/auth/domain"
	"jaga-warung-go/internal/module/auth/dto/login"
	userDomain "jaga-warung-go/internal/module/user/domain"
	"jaga-warung-go/internal/module/user/provider"
	"time"
)

type SessionService struct {
	UserProvider provider.UserProvider
	Repository   domain.SessionRepository
	hasher       PasswordHasher
	jwt          TokenService
}

func NewSessionService(userProvider provider.UserProvider, repository domain.SessionRepository, hasher PasswordHasher, jwt TokenService) *SessionService {
	return &SessionService{
		UserProvider: userProvider,
		Repository:   repository,
		hasher:       hasher,
		jwt:          jwt,
	}
}

func (s *SessionService) Login(ctx context.Context, phone, password string) (*login.LoginResponse, error) {
	user, err := s.UserProvider.GetUserByPhone(ctx, phone)
	if err != nil {
		if errors.Is(err, userDomain.ErrUserNotFound) {
			return nil, domain.ErrInvalidCredentials
		}
		return nil, err
	}
	if err := s.hasher.Compare(user.PasswordHash, password); err != nil {
		return nil, domain.ErrInvalidCredentials
	}

	generatedToken, err := s.jwt.Generate(phone)
	if err != nil {
		return nil, err
	}

	res := &login.LoginResponse{
		AccessToken:  generatedToken.AccessToken,
		RefreshToken: generatedToken.RefreshToken,
		ExpiresIn:    int64(time.Until(generatedToken.AccessTokenExpiredAt).Seconds()),
		TokenType:    "Bearer",
	}
	return res, nil
}
