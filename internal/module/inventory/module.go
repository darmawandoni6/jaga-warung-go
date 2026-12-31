package inventory

import (
	"jaga-warung-go/internal/module/catalog/provider"
	"jaga-warung-go/internal/module/inventory/handler"
	"jaga-warung-go/internal/module/inventory/repository"
	"jaga-warung-go/internal/module/inventory/service"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Module struct {
	AdjustmentStockHandler *handler.AdjustmentStockHandler
}

func NewModule(db *gorm.DB, productProvider provider.AdjustmentStockProvider) *Module {
	adjustmentRepo := repository.NewAdjustmentStockRepository(db)
	adjustmentService := service.NewAdjustmentStockService(adjustmentRepo, productProvider, db)
	adjustmentHandler := handler.NewAdjustmentStockHandler(adjustmentService)

	return &Module{
		AdjustmentStockHandler: adjustmentHandler,
	}
}

func (m *Module) RegisterRoutes(router *gin.RouterGroup) {
	RegisterRoutes(router, &Handlers{
		AdjustmentStock: m.AdjustmentStockHandler,
	})
}
