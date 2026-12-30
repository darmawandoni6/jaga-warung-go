package auth

import (
	"jaga-warung-go/internal/config"
	"jaga-warung-go/internal/module/auth/handler"
	"jaga-warung-go/internal/module/auth/repository"
	"jaga-warung-go/internal/module/auth/service"
	"jaga-warung-go/internal/module/user/provider"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Module struct {
	AuthHandler *handler.AuthHandler
}

func NewModule(db *gorm.DB, session config.SessionConfig, userProvider provider.UserProvider) *Module {
	sessionRepo := repository.NewSessionRepository(db)

	hasher := service.NewBcryptHasher(session.SessionSalt)
	tokenService := service.NewTokenService(
		&service.SecretConfig{
			Secret:    []byte(session.AccessSecret),
			ExpiredIn: session.AccessTokenTTL,
		},
		&service.SecretConfig{
			Secret:    []byte(session.RefreshSecret),
			ExpiredIn: session.RefreshTokenTTL,
		},
	)
	sessionService := service.NewSessionService(userProvider, sessionRepo, hasher, tokenService)

	authHandler := handler.NewAuthHandler(sessionService)

	return &Module{
		AuthHandler: authHandler,
	}
}

func (m *Module) RegisterRoutes(router *gin.RouterGroup) {
	RegisterRoutes(router, &Handlers{
		Auth: m.AuthHandler,
	})
}
