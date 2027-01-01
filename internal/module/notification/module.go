package notification

import (
	"jaga-warung-go/internal/module/notification/handler"
	"jaga-warung-go/internal/module/notification/repository"
	"jaga-warung-go/internal/module/notification/service"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Module struct {
	NotificationHandler *handler.NotificationHandler
}

func NewModule(db *gorm.DB) *Module {
	repo := repository.NewRepository(db)
	notificationService := service.NewService(repo)
	return &Module{
		NotificationHandler: handler.NewHandler(notificationService),
	}
}

func (m *Module) RegisterRoutes(router *gin.RouterGroup) {
	RegisterRoutes(router, &Handlers{
		Notification: m.NotificationHandler,
	})
}
