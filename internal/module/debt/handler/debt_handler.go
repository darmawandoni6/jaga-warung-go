package handler

import (
	debtDTO "jaga-warung-go/internal/module/debt/dto/debt"
	"jaga-warung-go/internal/module/debt/service"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

const userPhoneKey = "user_phone"

type DebtHandler struct {
	service *service.DebtService
}

func NewDebtHandler(service *service.DebtService) *DebtHandler {
	return &DebtHandler{service: service}
}

func userPhone(ctx *gin.Context) (string, bool) {
	phone := ctx.GetString(userPhoneKey)
	if phone == "" {
		httpx.Error(ctx, apperr.New(apperr.CodeUnauthorized, "unauthorized"))
		return "", false
	}
	return phone, true
}

func pathUUIDParam(ctx *gin.Context, name string) (uuid.UUID, bool) {
	idStr := ctx.Param(name)
	if idStr == "" {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, name+" is required"))
		return uuid.Nil, false
	}
	id, err := uuid.Parse(idStr)
	if err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, "invalid ID format"))
		return uuid.Nil, false
	}
	return id, true
}

func pathUUID(ctx *gin.Context) (uuid.UUID, bool) {
	return pathUUIDParam(ctx, "id")
}

func (h *DebtHandler) CreateDebt(ctx *gin.Context) {
	phone, ok := userPhone(ctx)
	if !ok {
		return
	}

	var req debtDTO.CreateRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}
	req.Normalize()
	if err := req.Validate(); err != nil {
		httpx.Error(ctx, err)
		return
	}

	debt, err := h.service.CreateDebt(ctx.Request.Context(), phone, &req)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.Created(ctx, debtDTO.ToResponse(debt))
}

func (h *DebtHandler) ListDebts(ctx *gin.Context) {
	phone, ok := userPhone(ctx)
	if !ok {
		return
	}

	var req debtDTO.ListRequest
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

	result, err := h.service.ListDebts(ctx.Request.Context(), phone, &req)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, result)
}

func (h *DebtHandler) GetDebt(ctx *gin.Context) {
	phone, ok := userPhone(ctx)
	if !ok {
		return
	}
	id, ok := pathUUID(ctx)
	if !ok {
		return
	}

	debt, err := h.service.GetDebt(ctx.Request.Context(), phone, id)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, debtDTO.ToResponse(debt))
}
