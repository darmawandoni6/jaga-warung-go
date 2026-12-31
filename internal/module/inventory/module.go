package inventory

import (
	catalogprovider "jaga-warung-go/internal/module/catalog/provider"
	"jaga-warung-go/internal/module/inventory/handler"
	"jaga-warung-go/internal/module/inventory/provider"
	"jaga-warung-go/internal/module/inventory/repository"
	"jaga-warung-go/internal/module/inventory/service"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Module struct {
	AdjustmentStockHandler *handler.AdjustmentStockHandler
	AdjustmentProvider     provider.AdjustmentProvider
}

func NewModule(db *gorm.DB, productProvider catalogprovider.AdjustmentStockProvider) *Module {
	adjustmentRepo := repository.NewAdjustmentStockRepository(db)
	adjustmentProvider := provider.NewAdjustmentProvider(productProvider, adjustmentRepo)
	adjustmentService := service.NewAdjustmentStockService(adjustmentRepo, adjustmentProvider, db)
	adjustmentHandler := handler.NewAdjustmentStockHandler(adjustmentService)

	return &Module{
		AdjustmentStockHandler: adjustmentHandler,
		AdjustmentProvider:     adjustmentProvider,
	}
}

func (m *Module) RegisterRoutes(router *gin.RouterGroup) {
	RegisterRoutes(router, &Handlers{
		AdjustmentStock: m.AdjustmentStockHandler,
	})
}
