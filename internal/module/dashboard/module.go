package dashboard

import (
	"jaga-warung-go/internal/module/dashboard/handler"
	"jaga-warung-go/internal/module/dashboard/repository"
	"jaga-warung-go/internal/module/dashboard/service"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Module struct {
	DashboardHandler *handler.DashboardHandler
}

func NewModule(db *gorm.DB) *Module {
	repo := repository.NewRepository(db)
	dashboardService := service.NewService(repo)
	return &Module{
		DashboardHandler: handler.NewDashboardHandler(dashboardService),
	}
}

func (m *Module) RegisterRoutes(router *gin.RouterGroup) {
	RegisterRoutes(router, &Handlers{
		Dashboard: m.DashboardHandler,
	})
}
