package handler

import (
	"jaga-warung-go/internal/module/catalog/dto/category"
	"jaga-warung-go/internal/module/catalog/service"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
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

	response := category.ToResponse(result)

	httpx.Created(ctx, response)
}

func (h *CategoryHandler) GetAllCategories(ctx *gin.Context) {
	result, err := h.service.GetAllCategories(ctx.Request.Context())
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	response := category.ToListResponse(result)
	httpx.OK(ctx, response)
}

func (h *CategoryHandler) GetCategoryByID(ctx *gin.Context) {
	idStr := ctx.Param("id")
	if idStr == "" {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, "ID is required"))
		return
	}
	id, err := uuid.Parse(idStr)
	if err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, "invalid ID format"))
		return
	}

	result, err := h.service.GetCategoryByID(ctx.Request.Context(), id)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	response := category.ToResponse(result)

	httpx.OK(ctx, response)
}

func (h *CategoryHandler) UpdateCategory(ctx *gin.Context) {

	var req category.UpdateRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}

	req.Normalize()

	if err := req.Validate(); err != nil {
		httpx.Error(ctx, err)
		return
	}

	result, err := h.service.UpdateCategory(ctx.Request.Context(), &req)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	response := category.ToResponse(result)

	httpx.OK(ctx, response)
}

func (h *CategoryHandler) DeleteCategory(ctx *gin.Context) {
	idStr := ctx.Param("id")
	if idStr == "" {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, "ID is required"))
		return
	}
	id, err := uuid.Parse(idStr)
	if err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, "invalid ID format"))
		return
	}

	err = h.service.DeleteCategory(ctx.Request.Context(), id)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, gin.H{"message": "Category deleted successfully"})
}
