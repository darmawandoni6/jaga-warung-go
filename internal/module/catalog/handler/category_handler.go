package handler

import (
	"jaga-warung-go/internal/module/catalog/dto/category"
	"jaga-warung-go/internal/module/catalog/service"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"

	"github.com/gin-gonic/gin"
)

type CategoryHandler struct {
	service *service.CategoryService
}

func NewCategoryHandler(
	service *service.CategoryService,
) *CategoryHandler {
	return &CategoryHandler{
		service: service,
	}
}

func (h *CategoryHandler) CreateCategory(ctx *gin.Context) {
	var req category.CreateRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}

	req.Normalize()

	if err := req.Validate(); err != nil {
		httpx.Error(ctx, err)
		return
	}

	result, err := h.service.CreateCategory(ctx.Request.Context(), &req)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	response := category.FromDomain(result)

	httpx.Created(ctx, response)
}
