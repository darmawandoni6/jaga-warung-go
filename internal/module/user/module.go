package user

import (
	"jaga-warung-go/internal/module/user/provider"
	"jaga-warung-go/internal/module/user/repository"

	"gorm.io/gorm"
)

type Module struct {
	Provider provider.UserProvider
}

func NewModule(db *gorm.DB) *Module {
	repo := repository.NewRepository(db)
	return &Module{Provider: provider.NewProvider(repo)}
}
