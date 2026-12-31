package handler

import (
	orderdto "jaga-warung-go/internal/module/order/dto/order"
	"jaga-warung-go/internal/module/order/service"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

const userPhoneKey = "user_phone"

type OrderHandler struct {
	service *service.OrderService
}

func NewOrderHandler(service *service.OrderService) *OrderHandler {
	return &OrderHandler{service: service}
}

func userPhone(ctx *gin.Context) (string, bool) {
	phone := ctx.GetString(userPhoneKey)
	if phone == "" {
		httpx.Error(ctx, apperr.New(apperr.CodeUnauthorized, "unauthorized"))
		return "", false
	}
	return phone, true
}

func pathUUID(ctx *gin.Context) (uuid.UUID, bool) {
	idStr := ctx.Param("id")
	if idStr == "" {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, "ID is required"))
		return uuid.Nil, false
	}
	id, err := uuid.Parse(idStr)
	if err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, "invalid ID format"))
		return uuid.Nil, false
	}
	return id, true
}

func (h *OrderHandler) CreateOrder(ctx *gin.Context) {
	phone, ok := userPhone(ctx)
	if !ok {
		return
	}

	var req orderdto.CreateRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}
	req.Normalize()
	if err := req.Validate(); err != nil {
		httpx.Error(ctx, err)
		return
	}

	order, err := h.service.CreateOrder(ctx.Request.Context(), phone, &req)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.Created(ctx, orderdto.ToResponse(order))
}

func (h *OrderHandler) ListOrders(ctx *gin.Context) {
	var req orderdto.ListRequest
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

	result, err := h.service.ListOrders(ctx.Request.Context(), &req)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, result)
}

func (h *OrderHandler) GetOrder(ctx *gin.Context) {
	id, ok := pathUUID(ctx)
	if !ok {
		return
	}

	order, err := h.service.GetOrder(ctx.Request.Context(), id)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, orderdto.ToResponse(order))
}

func (h *OrderHandler) UpdateOrder(ctx *gin.Context) {
	id, ok := pathUUID(ctx)
	if !ok {
		return
	}

	var req orderdto.UpdateRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}
	req.Normalize()
	if err := req.Validate(); err != nil {
		httpx.Error(ctx, err)
		return
	}

	order, err := h.service.UpdateOrder(ctx.Request.Context(), id, &req)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, orderdto.ToResponse(order))
}

func (h *OrderHandler) ValidateOrder(ctx *gin.Context) {
	id, ok := pathUUID(ctx)
	if !ok {
		return
	}

	order, removed, err := h.service.ValidateOrder(ctx.Request.Context(), id)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, orderdto.ToValidateResponse(order, removed))
}
