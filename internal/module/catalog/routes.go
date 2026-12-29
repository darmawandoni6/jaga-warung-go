package catalog

import (
	"jaga-warung-go/internal/module/catalog/handler"

	"github.com/gin-gonic/gin"
)

type Handlers struct {
	Category *handler.CategoryHandler
}

func RegisterRoutes(router *gin.RouterGroup, h *Handlers) {
	categories := router.Group("/categories")
	{
		// Category routes
		categories.POST("", h.Category.CreateCategory)
	}
}
