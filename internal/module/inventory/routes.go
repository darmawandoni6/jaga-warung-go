package inventory

import (
	"jaga-warung-go/internal/module/inventory/handler"

	"github.com/gin-gonic/gin"
)

type Handlers struct {
	AdjustmentStock *handler.AdjustmentStockHandler
}

func RegisterRoutes(router *gin.RouterGroup, h *Handlers) {
	adjustments := router.Group("/adjustment-stocks")
	{
		adjustments.POST("", h.AdjustmentStock.CreateAdjustment)
		adjustments.GET("", h.AdjustmentStock.ListAdjustments)
	}
}
