package notification

import (
	"jaga-warung-go/internal/module/notification/handler"

	"github.com/gin-gonic/gin"
)

type Handlers struct {
	Notification *handler.NotificationHandler
}

func RegisterRoutes(router *gin.RouterGroup, h *Handlers) {
	router.GET("/notifications", h.Notification.List)
}
