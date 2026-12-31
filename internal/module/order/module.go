package order

import (
	catalogprovider "jaga-warung-go/internal/module/catalog/provider"
	inventoryprovider "jaga-warung-go/internal/module/inventory/provider"
	"jaga-warung-go/internal/module/order/handler"
	"jaga-warung-go/internal/module/order/repository"
	"jaga-warung-go/internal/module/order/service"
	gatewayprovider "jaga-warung-go/internal/module/payment-gateway/provider"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Module struct {
	OrderHandler   *handler.OrderHandler
	PaymentHandler *handler.PaymentHandler
}

func NewModule(
	db *gorm.DB,
	productProvider catalogprovider.ProductProvider,
	adjustmentProvider inventoryprovider.AdjustmentProvider,
	gateways gatewayprovider.Registry,
) *Module {
	orderRepo := repository.NewOrderRepository(db)
	paymentRepo := repository.NewPaymentRepository(db)

	orderService := service.NewOrderService(orderRepo, productProvider, db)
	paymentService := service.NewPaymentService(orderRepo, paymentRepo, productProvider, adjustmentProvider, gateways, db)

	orderHandler := handler.NewOrderHandler(orderService)
	paymentHandler := handler.NewPaymentHandler(paymentService)

	return &Module{
		OrderHandler:   orderHandler,
		PaymentHandler: paymentHandler,
	}
}

func (m *Module) RegisterRoutes(router *gin.RouterGroup) {
	RegisterRoutes(router, &Handlers{
		Order:   m.OrderHandler,
		Payment: m.PaymentHandler,
	})
}

func (m *Module) RegisterPublicRoutes(router *gin.RouterGroup) {
	RegisterPublicRoutes(router, &Handlers{
		Order:   m.OrderHandler,
		Payment: m.PaymentHandler,
	})
}
