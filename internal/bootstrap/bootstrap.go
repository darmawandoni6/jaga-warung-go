package bootstrap

import (
	"jaga-warung-go/internal/config"
	"jaga-warung-go/internal/module/auth"
	"jaga-warung-go/internal/module/catalog"
	"jaga-warung-go/internal/module/inventory"
	"jaga-warung-go/internal/module/order"
	"jaga-warung-go/internal/module/payment-gateway"
	"jaga-warung-go/internal/module/user"
	"jaga-warung-go/internal/shared/database"
	"jaga-warung-go/internal/shared/middleware"
	"log/slog"

	"github.com/gin-gonic/gin"
)

type Dependencies struct {
	Config *config.Config
	Logger *slog.Logger
	DB     *database.DB
}

func NewRouter(deps Dependencies) *gin.Engine {
	if deps.Config.IsProd() {
		gin.SetMode(gin.ReleaseMode)
	}
	router := gin.New()
	router.Use(
		middleware.RequestID(),
		middleware.Logger(deps.Logger),
		middleware.Recovery(deps.Logger),
		middleware.CORS(deps.Config.CORSAllowOrigins),
	)
	router.GET("/health", healthHandler(deps.DB, deps.Logger))

	catalogModule := catalog.NewModule(deps.DB.Postgres)
	inventoryModule := inventory.NewModule(deps.DB.Postgres, catalogModule.ProductAdjustmentProvider)
	paymentGatewayModule := paymentgateway.NewModule(deps.Config.Payment)
	orderModule := order.NewModule(
		deps.DB.Postgres,
		catalogModule.ProductProvider,
		inventoryModule.AdjustmentProvider,
		paymentGatewayModule.Registry,
	)
	userModule := user.NewModule(deps.DB.Postgres)
	authModule := auth.NewModule(deps.DB.Postgres, deps.Config.Session, userModule.Provider)

	api := router.Group("/api/v1")
	{
		authModule.RegisterRoutes(api)
		orderModule.RegisterPublicRoutes(api)

		protected := api.Group("", authModule.JWTAuth())
		catalogModule.RegisterRoutes(protected)
		inventoryModule.RegisterRoutes(protected)
		orderModule.RegisterRoutes(protected)
	}

	return router
}
