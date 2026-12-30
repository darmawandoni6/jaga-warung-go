package handler

import (
	"jaga-warung-go/internal/module/auth/dto/login"
	"jaga-warung-go/internal/module/auth/service"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"

	"github.com/gin-gonic/gin"
)

type AuthHandler struct {
	service *service.SessionService
}

func NewAuthHandler(service *service.SessionService) *AuthHandler {
	return &AuthHandler{service: service}
}

func (h *AuthHandler) Login(ctx *gin.Context) {
	var req login.LoginRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}

	req.Normalize()

	if err := req.Validate(); err != nil {
		httpx.Error(ctx, err)
		return
	}

	result, err := h.service.Login(ctx.Request.Context(), req.Phone, req.Password)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, result)
}
