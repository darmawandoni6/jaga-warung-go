package handler

import (
	"errors"
	"io"
	"net/http"
	"strings"

	debtDTO "jaga-warung-go/internal/module/debt/dto/debt"
	"jaga-warung-go/internal/module/debt/service"
	gatewayProvider "jaga-warung-go/internal/module/payment-gateway/provider"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"

	"github.com/gin-gonic/gin"
)

type DebtPaymentHandler struct {
	service *service.DebtPaymentService
}

func NewDebtPaymentHandler(service *service.DebtPaymentService) *DebtPaymentHandler {
	return &DebtPaymentHandler{service: service}
}

func (h *DebtPaymentHandler) CreatePayment(ctx *gin.Context) {
	phone, ok := userPhone(ctx)
	if !ok {
		return
	}
	debtID, ok := pathUUID(ctx)
	if !ok {
		return
	}

	var req debtDTO.CreatePaymentRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}
	req.Normalize()
	if err := req.Validate(); err != nil {
		httpx.Error(ctx, err)
		return
	}

	payment, debt, err := h.service.CreatePayment(ctx.Request.Context(), phone, debtID, &req)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.Created(ctx, debtDTO.ToActionResponse(payment, debt))
}

func (h *DebtPaymentHandler) SyncPayment(ctx *gin.Context) {
	phone, ok := userPhone(ctx)
	if !ok {
		return
	}
	debtID, ok := pathUUID(ctx)
	if !ok {
		return
	}
	paymentID, ok := pathUUIDParam(ctx, "paymentId")
	if !ok {
		return
	}

	payment, debt, err := h.service.SyncPayment(ctx.Request.Context(), phone, debtID, paymentID)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, debtDTO.ToActionResponse(payment, debt))
}

func (h *DebtPaymentHandler) CancelPayment(ctx *gin.Context) {
	phone, ok := userPhone(ctx)
	if !ok {
		return
	}
	debtID, ok := pathUUID(ctx)
	if !ok {
		return
	}
	paymentID, ok := pathUUIDParam(ctx, "paymentId")
	if !ok {
		return
	}

	payment, debt, err := h.service.CancelPayment(ctx.Request.Context(), phone, debtID, paymentID)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, debtDTO.ToActionResponse(payment, debt))
}

func (h *DebtPaymentHandler) GatewayWebhook(ctx *gin.Context) {
	providerName := strings.ToLower(strings.TrimSpace(ctx.Param("provider")))
	ctx.Request.Body = http.MaxBytesReader(ctx.Writer, ctx.Request.Body, 1<<20)
	body, err := io.ReadAll(ctx.Request.Body)
	if err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, "body notifikasi tidak valid"))
		return
	}

	err = h.service.HandleGatewayNotification(ctx.Request.Context(), providerName, body)
	if err == nil {
		httpx.OK(ctx, nil)
		return
	}

	switch {
	case errors.Is(err, gatewayProvider.ErrInvalidSignature):
		httpx.Error(ctx, apperr.New(apperr.CodeUnauthorized, "signature notifikasi tidak valid"))
	case errors.Is(err, gatewayProvider.ErrInvalidNotification), errors.Is(err, gatewayProvider.ErrGatewayNotFound):
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
	default:
		httpx.Error(ctx, apperr.Internal(err))
	}
}
