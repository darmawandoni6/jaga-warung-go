package repository

import (
	"context"
	"jaga-warung-go/internal/module/user/domain"

	"gorm.io/gorm"
)

var _ domain.UserRepository = (*user_repository)(nil)

type user_repository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) domain.UserRepository {
	return &user_repository{db: db}
}

func (r *user_repository) GetUserByPhone(ctx context.Context, phone string) (*domain.UserModel, error) {
	var user domain.UserModel
	if err := r.db.Where("phone = ?", phone).First(&user).Error; err != nil {
		return nil, err
	}
	return &user, nil
}
