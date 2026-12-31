package handler

import (
	adjustmentstock "jaga-warung-go/internal/module/inventory/dto/adjustment_stock"
	"jaga-warung-go/internal/module/inventory/service"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"

	"github.com/gin-gonic/gin"
)

type AdjustmentStockHandler struct {
	service *service.AdjustmentStockService
}

func NewAdjustmentStockHandler(service *service.AdjustmentStockService) *AdjustmentStockHandler {
	return &AdjustmentStockHandler{service: service}
}

func (h *AdjustmentStockHandler) CreateAdjustment(ctx *gin.Context) {
	var req adjustmentstock.CreateRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}

	req.Normalize()

	if err := req.Validate(); err != nil {
		httpx.Error(ctx, err)
		return
	}

	result, err := h.service.CreateAdjustment(ctx.Request.Context(), &req)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.Created(ctx, adjustmentstock.ToResponse(result))
}

func (h *AdjustmentStockHandler) ListAdjustments(ctx *gin.Context) {
	var req adjustmentstock.ListRequest
	if err := ctx.ShouldBindQuery(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}

	req.DefaultValue()

	if err := req.Validate(); err != nil {
		httpx.Error(ctx, err)
		return
	}

	items, total, err := h.service.FindAllByProduct(ctx.Request.Context(), req.ProductID, req.Page, req.PerPage)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, adjustmentstock.ToListResponse(items, total, req.Page, req.PerPage))
}
