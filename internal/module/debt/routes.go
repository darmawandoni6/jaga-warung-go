package debt

import (
	"jaga-warung-go/internal/module/debt/handler"

	"github.com/gin-gonic/gin"
)

type Handlers struct {
	Debt    *handler.DebtHandler
	Payment *handler.DebtPaymentHandler
}

func RegisterRoutes(router *gin.RouterGroup, h *Handlers) {
	debts := router.Group("/debts")
	{
		debts.POST("", h.Debt.CreateDebt)
		debts.GET("", h.Debt.ListDebts)
		debts.GET("/:id", h.Debt.GetDebt)
		debts.POST("/:id/payments", h.Payment.CreatePayment)
		debts.POST("/:id/payments/:paymentId/sync", h.Payment.SyncPayment)
		debts.POST("/:id/payments/:paymentId/cancel", h.Payment.CancelPayment)
	}
}
