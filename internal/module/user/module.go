package user

import (
	"jaga-warung-go/internal/module/user/handler"
	"jaga-warung-go/internal/module/user/provider"
	"jaga-warung-go/internal/module/user/repository"
	"jaga-warung-go/internal/module/user/service"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Module struct {
	Provider    provider.UserProvider
	UserHandler *handler.UserHandler
}

func NewModule(db *gorm.DB, hasher service.PasswordHasher, sessions service.SessionManager) *Module {
	repo := repository.NewRepository(db)
	userService := service.NewUserService(repo, hasher, sessions)
	return &Module{
		Provider:    provider.NewProvider(repo),
		UserHandler: handler.NewUserHandler(userService),
	}
}

func (m *Module) RegisterRoutes(router *gin.RouterGroup) {
	RegisterRoutes(router, &Handlers{
		User: m.UserHandler,
	})
}
