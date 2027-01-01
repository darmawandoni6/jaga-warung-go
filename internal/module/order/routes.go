package order

import (
	"jaga-warung-go/internal/module/order/handler"

	"github.com/gin-gonic/gin"
)

type Handlers struct {
	Order   *handler.OrderHandler
	Payment *handler.PaymentHandler
}

func RegisterRoutes(router *gin.RouterGroup, h *Handlers) {
	orders := router.Group("/orders")
	{
		orders.POST("", h.Order.CreateOrder)
		orders.GET("", h.Order.ListOrders)
		orders.GET("/:id", h.Order.GetOrder)
		orders.PUT("/:id", h.Order.UpdateOrder)
		orders.POST("/:id/validate", h.Order.ValidateOrder)
		orders.GET("/:id/payments", h.Payment.ListOrderPayments)
		orders.POST("/:id/payments", h.Payment.CreatePayment)
	}

	payments := router.Group("/payments")
	{
		payments.GET("", h.Payment.ListPayments)
		payments.GET("/:id", h.Payment.GetPayment)
		payments.POST("/:id/complete", h.Payment.CompletePayment)
		payments.POST("/:id/cancel", h.Payment.CancelPayment)
		payments.POST("/:id/sync", h.Payment.SyncPayment)
	}
}

func RegisterPublicRoutes(router *gin.RouterGroup, h *Handlers) {
	router.POST("/webhooks/payments/:provider", h.Payment.GatewayWebhook)
}
