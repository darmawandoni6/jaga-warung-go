package auth

import (
	"jaga-warung-go/internal/module/auth/handler"

	"github.com/gin-gonic/gin"
)

type Handlers struct {
	Auth *handler.AuthHandler
}

func RegisterRoutes(router *gin.RouterGroup, h *Handlers) {
	authRoutes := router.Group("/auth")
	{
		authRoutes.POST("login", h.Auth.Login)
		authRoutes.POST("refresh", h.Auth.Refresh)
	}
}

func RegisterProtectedRoutes(router *gin.RouterGroup, h *Handlers) {
	authRoutes := router.Group("/auth")
	{
		authRoutes.POST("logout", h.Auth.Logout)
	}
}
