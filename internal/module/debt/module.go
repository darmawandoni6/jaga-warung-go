package debt

import (
	"jaga-warung-go/internal/module/debt/handler"
	"jaga-warung-go/internal/module/debt/repository"
	"jaga-warung-go/internal/module/debt/service"
	gatewayprovider "jaga-warung-go/internal/module/payment-gateway/provider"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Module struct {
	DebtHandler        *handler.DebtHandler
	DebtPaymentHandler *handler.DebtPaymentHandler
}

func NewModule(db *gorm.DB, gateways gatewayprovider.Registry) *Module {
	debtRepo := repository.NewDebtRepository(db)
	paymentRepo := repository.NewDebtPaymentRepository(db)

	debtService := service.NewDebtService(debtRepo, paymentRepo)
	paymentService := service.NewDebtPaymentService(debtRepo, paymentRepo, gateways, db)

	return &Module{
		DebtHandler:        handler.NewDebtHandler(debtService),
		DebtPaymentHandler: handler.NewDebtPaymentHandler(paymentService),
	}
}

func (m *Module) RegisterRoutes(router *gin.RouterGroup) {
	RegisterRoutes(router, &Handlers{
		Debt:    m.DebtHandler,
		Payment: m.DebtPaymentHandler,
	})
}
