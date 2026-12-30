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
		categories.GET("", h.Category.GetAllCategories)
		categories.PUT("", h.Category.UpdateCategory)
		categories.GET("/:id", h.Category.GetCategoryByID)
		categories.DELETE("/:id", h.Category.DeleteCategory)
	}
}
