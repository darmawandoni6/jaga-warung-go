package handler

import (
	"jaga-warung-go/internal/module/auth/dto/login"
	"jaga-warung-go/internal/module/auth/dto/refresh"
	authmiddleware "jaga-warung-go/internal/module/auth/middleware"
	"jaga-warung-go/internal/module/auth/service"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type AuthHandler struct {
	service *service.SessionService
}

func NewAuthHandler(service *service.SessionService) *AuthHandler {
	return &AuthHandler{service: service}
}

func (h *AuthHandler) Login(ctx *gin.Context) {
	var req login.LoginRequest
	ctx.Request.Body = http.MaxBytesReader(ctx.Writer, ctx.Request.Body, 4<<10)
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

func (h *AuthHandler) Refresh(ctx *gin.Context) {
	var req refresh.RefreshRequest
	ctx.Request.Body = http.MaxBytesReader(ctx.Writer, ctx.Request.Body, 4<<10)
	if err := ctx.ShouldBindJSON(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}

	req.Normalize()
	if err := req.Validate(); err != nil {
		httpx.Error(ctx, err)
		return
	}

	result, err := h.service.Refresh(ctx.Request.Context(), req.RefreshToken)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, result)
}

func (h *AuthHandler) Logout(ctx *gin.Context) {
	raw, ok := ctx.Get(authmiddleware.SessionIDKey)
	sessionID, valid := raw.(uuid.UUID)
	if !ok || !valid || sessionID == uuid.Nil {
		httpx.Error(ctx, apperr.New(apperr.CodeUnauthorized, "unauthorized"))
		return
	}

	if err := h.service.Logout(ctx.Request.Context(), sessionID); err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, gin.H{"message": "Logout berhasil"})
}
