package handler

import (
	"errors"
	"io"
	paymentdto "jaga-warung-go/internal/module/order/dto/payment"
	"jaga-warung-go/internal/module/order/service"
	gatewayProvider "jaga-warung-go/internal/module/payment-gateway/provider"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
)

type PaymentHandler struct {
	service *service.PaymentService
}

func NewPaymentHandler(service *service.PaymentService) *PaymentHandler {
	return &PaymentHandler{service: service}
}

func (h *PaymentHandler) CreatePayment(ctx *gin.Context) {
	orderID, ok := pathUUID(ctx)
	if !ok {
		return
	}

	var req paymentdto.CreateRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}
	req.Normalize()
	if err := req.Validate(); err != nil {
		httpx.Error(ctx, err)
		return
	}

	payment, order, err := h.service.CreatePayment(ctx.Request.Context(), orderID, req.Metode, req.Gateway)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.Created(ctx, paymentdto.ToActionResponse(payment, order))
}

func (h *PaymentHandler) CompletePayment(ctx *gin.Context) {
	paymentID, ok := pathUUID(ctx)
	if !ok {
		return
	}

	payment, order, err := h.service.CompletePayment(ctx.Request.Context(), paymentID)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, paymentdto.ToActionResponse(payment, order))
}

func (h *PaymentHandler) CancelPayment(ctx *gin.Context) {
	paymentID, ok := pathUUID(ctx)
	if !ok {
		return
	}

	payment, order, err := h.service.CancelPayment(ctx.Request.Context(), paymentID)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, paymentdto.ToActionResponse(payment, order))
}

func (h *PaymentHandler) GetPayment(ctx *gin.Context) {
	paymentID, ok := pathUUID(ctx)
	if !ok {
		return
	}

	payment, err := h.service.GetPayment(ctx.Request.Context(), paymentID)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, paymentdto.ToResponse(payment))
}

func (h *PaymentHandler) ListPayments(ctx *gin.Context) {
	phone, ok := userPhone(ctx)
	if !ok {
		return
	}

	var req paymentdto.ListRequest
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

	payments, total, err := h.service.ListPayments(ctx.Request.Context(), phone, &req)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, paymentdto.ToPagedListResponse(payments, total, req.Page, req.PerPage))
}

func (h *PaymentHandler) ListOrderPayments(ctx *gin.Context) {
	orderID, ok := pathUUID(ctx)
	if !ok {
		return
	}

	payments, err := h.service.ListOrderPayments(ctx.Request.Context(), orderID)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, paymentdto.ToListResponse(payments))
}

func (h *PaymentHandler) SyncPayment(ctx *gin.Context) {
	paymentID, ok := pathUUID(ctx)
	if !ok {
		return
	}

	payment, order, err := h.service.SyncPayment(ctx.Request.Context(), paymentID)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, paymentdto.ToActionResponse(payment, order))
}

func (h *PaymentHandler) GatewayWebhook(ctx *gin.Context) {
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
