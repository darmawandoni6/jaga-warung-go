package user

import (
	"jaga-warung-go/internal/module/user/handler"

	"github.com/gin-gonic/gin"
)

type Handlers struct {
	User *handler.UserHandler
}

func RegisterRoutes(router *gin.RouterGroup, h *Handlers) {
	users := router.Group("/users")
	{
		users.GET("/me", h.User.GetMe)
		users.PUT("/me", h.User.UpdateMe)
	}
}
