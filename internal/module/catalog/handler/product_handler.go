package handler

import (
	"jaga-warung-go/internal/module/catalog/dto/product"
	"jaga-warung-go/internal/module/catalog/service"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type ProductHandler struct {
	service *service.ProductService
}

func NewProductHandler(service *service.ProductService) *ProductHandler {
	return &ProductHandler{service: service}
}

func (h *ProductHandler) CreateProduct(ctx *gin.Context) {
	var req product.CreateProductRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}

	if err := req.Validate(); err != nil {
		httpx.Error(ctx, err)
		return
	}

	if err := h.service.CreateProduct(ctx.Request.Context(), &req); err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, nil)
}

func (h *ProductHandler) ListProducts(ctx *gin.Context) {
	var req product.ListRequest
	if err := ctx.ShouldBindQuery(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}

	req.Normalize()
	req.DefaultValue()

	if err := req.Validate(); err != nil {
		httpx.Error(ctx, err)
		return
	}

	result, err := h.service.ListProduct(ctx.Request.Context(), &req)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, result)
}

func (h *ProductHandler) ListProductOptions(ctx *gin.Context) {
	var req product.OptionRequest
	if err := ctx.ShouldBindQuery(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}

	req.Normalize()

	search := ""
	if req.Search != nil {
		search = *req.Search
	}

	products, err := h.service.ListActiveProducts(ctx.Request.Context(), search)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, product.ToOptionListResponse(products))
}

func (h *ProductHandler) UpdateProduct(ctx *gin.Context) {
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

	var req product.UpdateRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}

	req.Normalize()

	if err := req.Validate(); err != nil {
		httpx.Error(ctx, err)
		return
	}

	result, err := h.service.UpdateProduct(ctx.Request.Context(), id, &req)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, product.ToResponse(result))
}

func (h *ProductHandler) DeleteProduct(ctx *gin.Context) {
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

	if err := h.service.DeactivateProduct(ctx.Request.Context(), id); err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, gin.H{"message": "Product deactivated successfully"})
}

func (h *ProductHandler) DeleteProductPermanent(ctx *gin.Context) {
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

	if err := h.service.DeleteProduct(ctx.Request.Context(), id); err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, gin.H{"message": "Product deleted successfully"})
}
