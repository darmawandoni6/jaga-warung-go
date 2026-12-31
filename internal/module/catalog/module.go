package catalog

import (
	"jaga-warung-go/internal/module/catalog/handler"
	"jaga-warung-go/internal/module/catalog/provider"
	"jaga-warung-go/internal/module/catalog/repository"
	"jaga-warung-go/internal/module/catalog/service"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Module struct {
	CategoryHandler           *handler.CategoryHandler
	ProductHandler            *handler.ProductHandler
	ProductAdjustmentProvider provider.AdjustmentStockProvider
	ProductProvider           provider.ProductProvider
}

func NewModule(db *gorm.DB) *Module {

	categoryRepo := repository.NewCategoryRepository(db)
	categoryService := service.NewCategoryService(categoryRepo)
	categoryHandler := handler.NewCategoryHandler(categoryService)

	productRepo := repository.NewProductRepository(db)
	productService := service.NewProductService(productRepo)
	productHandler := handler.NewProductHandler(productService)

	productAdjustmentProvider := provider.NewAdjustmentStockProvider(productRepo)
	productProvider := provider.NewProductProvider(productRepo)

	return &Module{
		CategoryHandler:           categoryHandler,
		ProductHandler:            productHandler,
		ProductAdjustmentProvider: productAdjustmentProvider,
		ProductProvider:           productProvider,
	}
}

func (m *Module) RegisterRoutes(router *gin.RouterGroup) {
	RegisterRoutes(router, &Handlers{
		Category: m.CategoryHandler,
		Product:  m.ProductHandler,
	})
}
