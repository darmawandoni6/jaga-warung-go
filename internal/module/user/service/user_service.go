package service

import (
	"context"
	"jaga-warung-go/internal/module/auth/dto/login"
	"jaga-warung-go/internal/module/user/domain"
	userDTO "jaga-warung-go/internal/module/user/dto/user"
)

type PasswordHasher interface {
	Hash(password string) (string, error)
	Compare(hash, password string) error
}

type SessionManager interface {
	RotateSession(ctx context.Context, phone string) (*login.LoginResponse, error)
}

type UserService struct {
	repo     domain.UserRepository
	hasher   PasswordHasher
	sessions SessionManager
}

func NewUserService(repo domain.UserRepository, hasher PasswordHasher, sessions SessionManager) *UserService {
	return &UserService{
		repo:     repo,
		hasher:   hasher,
		sessions: sessions,
	}
}

func (s *UserService) GetProfile(ctx context.Context, phone string) (*domain.UserModel, error) {
	return s.repo.GetUserByPhone(ctx, phone)
}

func (s *UserService) UpdateProfile(ctx context.Context, phone string, req *userDTO.UpdateRequest) (*domain.UserModel, *login.LoginResponse, error) {
	user, err := s.repo.GetUserByPhone(ctx, phone)
	if err != nil {
		return nil, nil, err
	}

	if req.Name != nil {
		user.Name = *req.Name
	}
	if req.StoreName != nil {
		user.StoreName = *req.StoreName
	}
	if req.StoreAddress != nil {
		user.StoreAddress = *req.StoreAddress
	}
	if req.StorePhone != nil {
		user.StorePhone = *req.StorePhone
	}
	if req.StoreLogo != nil {
		user.StoreLogo = *req.StoreLogo
	}

	passwordChanged := req.NewPassword != nil && *req.NewPassword != ""
	if passwordChanged {
		if err := s.hasher.Compare(user.PasswordHash, *req.OldPassword); err != nil {
			return nil, nil, domain.ErrInvalidOldPassword
		}
		hash, err := s.hasher.Hash(*req.NewPassword)
		if err != nil {
			return nil, nil, err
		}
		user.PasswordHash = hash
	}

	if err := s.repo.UpdateUser(ctx, user); err != nil {
		return nil, nil, err
	}

	updated, err := s.repo.GetUserByPhone(ctx, phone)
	if err != nil {
		return nil, nil, err
	}

	var token *login.LoginResponse
	if passwordChanged {
		token, err = s.sessions.RotateSession(ctx, phone)
		if err != nil {
			return nil, nil, err
		}
	}

	return updated, token, nil
}
