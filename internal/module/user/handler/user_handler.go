package handler

import (
	userDTO "jaga-warung-go/internal/module/user/dto/user"
	"jaga-warung-go/internal/module/user/service"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"

	"github.com/gin-gonic/gin"
)

const userPhoneKey = "user_phone"

type UserHandler struct {
	service *service.UserService
}

func NewUserHandler(service *service.UserService) *UserHandler {
	return &UserHandler{service: service}
}

func userPhone(ctx *gin.Context) (string, bool) {
	phone := ctx.GetString(userPhoneKey)
	if phone == "" {
		httpx.Error(ctx, apperr.New(apperr.CodeUnauthorized, "unauthorized"))
		return "", false
	}
	return phone, true
}

func (h *UserHandler) GetMe(ctx *gin.Context) {
	phone, ok := userPhone(ctx)
	if !ok {
		return
	}

	user, err := h.service.GetProfile(ctx.Request.Context(), phone)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, userDTO.ToResponse(user))
}

func (h *UserHandler) UpdateMe(ctx *gin.Context) {
	phone, ok := userPhone(ctx)
	if !ok {
		return
	}

	var req userDTO.UpdateRequest
	if err := ctx.ShouldBindJSON(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}

	req.Normalize()
	if err := req.Validate(); err != nil {
		httpx.Error(ctx, err)
		return
	}

	user, token, err := h.service.UpdateProfile(ctx.Request.Context(), phone, &req)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, userDTO.UpdateResponse{
		User:  userDTO.ToResponse(user),
		Token: token,
	})
}
