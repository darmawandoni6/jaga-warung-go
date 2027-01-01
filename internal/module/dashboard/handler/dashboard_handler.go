package handler

import (
	dashboardDTO "jaga-warung-go/internal/module/dashboard/dto/dashboard"
	"jaga-warung-go/internal/module/dashboard/service"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"
	"time"

	"github.com/gin-gonic/gin"
)

const userPhoneKey = "user_phone"

type DashboardHandler struct {
	service *service.DashboardService
}

func NewDashboardHandler(service *service.DashboardService) *DashboardHandler {
	return &DashboardHandler{service: service}
}

func (h *DashboardHandler) GetSummary(ctx *gin.Context) {
	phone := ctx.GetString(userPhoneKey)
	if phone == "" {
		httpx.Error(ctx, apperr.New(apperr.CodeUnauthorized, "unauthorized"))
		return
	}

	var req dashboardDTO.SummaryRequest
	if err := ctx.ShouldBindQuery(&req); err != nil {
		httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, err.Error()))
		return
	}
	req.Normalize()
	if err := req.Validate(); err != nil {
		httpx.Error(ctx, err)
		return
	}

	from, to, err := req.Period(time.Now())
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	data, err := h.service.GetDashboard(ctx.Request.Context(), phone, from, to)
	if err != nil {
		httpx.Error(ctx, err)
		return
	}

	httpx.OK(ctx, dashboardDTO.ToResponse(data, from, to))
}
