package handler

import (
	notificationDTO "jaga-warung-go/internal/module/notification/dto/notification"
	"jaga-warung-go/internal/module/notification/service"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"

	"github.com/gin-gonic/gin"
)

type NotificationHandler struct {
	service *service.NotificationService
}

func NewHandler(service *service.NotificationService) *NotificationHandler {
	return &NotificationHandler{service: service}
}

func (h *NotificationHandler) List(ctx *gin.Context) {
	phone := ctx.GetString("user_phone")
	if phone == "" {
		httpx.Error(ctx, apperr.New(apperr.CodeUnauthorized, "unauthorized"))
		return
	}

	items, err := h.service.List(ctx.Request.Context(), phone)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, notificationDTO.ToListResponse(items))
}
