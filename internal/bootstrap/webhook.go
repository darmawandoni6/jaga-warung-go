package bootstrap

import (
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"strings"

	"jaga-warung-go/internal/module/debt/domain"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"

	"github.com/gin-gonic/gin"
)

func paymentWebhook(orderHandler, debtHandler gin.HandlerFunc) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		ctx.Request.Body = http.MaxBytesReader(ctx.Writer, ctx.Request.Body, 1<<20)
		body, err := io.ReadAll(ctx.Request.Body)
		if err != nil {
			httpx.Error(ctx, apperr.New(apperr.CodeInvalidInput, "body notifikasi tidak valid"))
			return
		}
		ctx.Request.Body = io.NopCloser(bytes.NewReader(body))

		var payload struct {
			OrderID string `json:"order_id"`
		}
		_ = json.Unmarshal(body, &payload)

		if strings.HasPrefix(payload.OrderID, domain.DebtGatewayOrderPrefix) {
			debtHandler(ctx)
			return
		}
		orderHandler(ctx)
	}
}
