package catalog

import (
	"jaga-warung-go/internal/module/catalog/handler"

	"github.com/gin-gonic/gin"
)

type Handlers struct {
	Category *handler.CategoryHandler
	Product  *handler.ProductHandler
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

	products := router.Group("/products")
	{
		products.POST("", h.Product.CreateProduct)
		products.GET("", h.Product.ListProducts)
		products.GET("/options", h.Product.ListProductOptions)
		products.PUT("/:id", h.Product.UpdateProduct)
		products.DELETE("/:id", h.Product.DeleteProduct)
		products.DELETE("/:id/permanent", h.Product.DeleteProductPermanent)
	}
}
