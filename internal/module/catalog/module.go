package catalog

import (
	"jaga-warung-go/internal/module/catalog/handler"
	"jaga-warung-go/internal/module/catalog/repository"
	"jaga-warung-go/internal/module/catalog/service"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Module struct {
	CategoryHandler *handler.CategoryHandler
}

func NewModule(db *gorm.DB) *Module {

	categoryRepo := repository.NewCategoryRepository(db)
	categoryService := service.NewCategoryService(categoryRepo)
	categoryHandler := handler.NewCategoryHandler(categoryService)

	return &Module{
		CategoryHandler: categoryHandler,
	}
}

func (m *Module) RegisterRoutes(router *gin.RouterGroup) {
	RegisterRoutes(router, &Handlers{
		Category: m.CategoryHandler,
	})
}
