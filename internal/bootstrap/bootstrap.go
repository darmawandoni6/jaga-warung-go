package bootstrap

import (
	"jaga-warung-go/internal/config"
	"jaga-warung-go/internal/module/auth"
	"jaga-warung-go/internal/module/catalog"
	"jaga-warung-go/internal/module/debt"
	"jaga-warung-go/internal/module/inventory"
	"jaga-warung-go/internal/module/order"
	paymentGateway "jaga-warung-go/internal/module/payment-gateway"
	"jaga-warung-go/internal/module/user"
	userProvider "jaga-warung-go/internal/module/user/provider"
	userRepository "jaga-warung-go/internal/module/user/repository"
	"jaga-warung-go/internal/shared/database"
	"jaga-warung-go/internal/shared/middleware"

	"github.com/gin-gonic/gin"
)

type Dependencies struct {
	Config *config.Config
	DB     *database.DB
}

func NewRouter(deps Dependencies) *gin.Engine {
	if deps.Config.IsProd() {
		gin.SetMode(gin.ReleaseMode)
	}
	router := gin.New()
	router.Use(
		middleware.RequestID(),
		middleware.Logger(),
		middleware.Recovery(),
		middleware.CORS(deps.Config.CORSAllowOrigins),
	)
	router.GET("/health", healthHandler(deps.DB))

	catalogModule := catalog.NewModule(deps.DB.Postgres)
	inventoryModule := inventory.NewModule(deps.DB.Postgres, catalogModule.ProductAdjustmentProvider)
	paymentGatewayModule := paymentGateway.NewModule(deps.Config.Payment)
	orderModule := order.NewModule(
		deps.DB.Postgres,
		catalogModule.ProductProvider,
		inventoryModule.AdjustmentProvider,
		paymentGatewayModule.Registry,
	)
	debtModule := debt.NewModule(deps.DB.Postgres, paymentGatewayModule.Registry)
	userRepo := userRepository.NewRepository(deps.DB.Postgres)
	authModule := auth.NewModule(deps.DB.Postgres, deps.Config.Session, userProvider.NewProvider(userRepo))
	userModule := user.NewModule(deps.DB.Postgres, authModule.PasswordHasher(), authModule.SessionManager())

	api := router.Group("/api/v1")
	{
		authModule.RegisterRoutes(api)
		api.POST("/webhooks/payments/:provider", paymentWebhook(
			orderModule.PaymentHandler.GatewayWebhook,
			debtModule.DebtPaymentHandler.GatewayWebhook,
		))

		protected := api.Group("", authModule.JWTAuth())
		catalogModule.RegisterRoutes(protected)
		inventoryModule.RegisterRoutes(protected)
		orderModule.RegisterRoutes(protected)
		debtModule.RegisterRoutes(protected)
		userModule.RegisterRoutes(protected)
	}

	return router
}
