package dashboard

import (
	"jaga-warung-go/internal/module/dashboard/handler"

	"github.com/gin-gonic/gin"
)

type Handlers struct {
	Dashboard *handler.DashboardHandler
}

func RegisterRoutes(router *gin.RouterGroup, h *Handlers) {
	dashboardRoutes := router.Group("/dashboard")
	{
		dashboardRoutes.GET("/summary", h.Dashboard.GetSummary)
	}
}
