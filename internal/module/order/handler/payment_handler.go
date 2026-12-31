package handler

import (
	paymentdto "jaga-warung-go/internal/module/order/dto/payment"
	"jaga-warung-go/internal/module/order/service"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"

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

	payment, order, err := h.service.CreatePayment(ctx.Request.Context(), orderID, req.Metode)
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
