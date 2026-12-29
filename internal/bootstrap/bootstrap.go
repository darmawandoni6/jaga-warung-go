package bootstrap

import (
	"jaga-warung-go/internal/config"
	"jaga-warung-go/internal/module/catalog"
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

	api := router.Group("/api/v1")
	{
		catalogModule.RegisterRoutes(api)
	}

	return router
}
