package repository

import (
	"context"
	"errors"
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
	if err := r.db.WithContext(ctx).Where("phone = ?", phone).First(&user).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, domain.ErrUserNotFound
		}
		return nil, err
	}
	return &user, nil
}

func (r *user_repository) UpdateUser(ctx context.Context, user *domain.UserModel) error {
	res := r.db.WithContext(ctx).
		Model(&domain.UserModel{}).
		Where("phone = ?", user.Phone).
		Updates(map[string]any{
			"name":          user.Name,
			"store_name":    user.StoreName,
			"store_address": user.StoreAddress,
			"store_phone":   user.StorePhone,
			"store_logo":    user.StoreLogo,
			"password_hash": user.PasswordHash,
		})
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return domain.ErrUserNotFound
	}
	return nil
}
