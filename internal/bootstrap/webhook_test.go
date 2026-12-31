package bootstrap

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestPaymentWebhookDispatch(t *testing.T) {
	gin.SetMode(gin.TestMode)
	cases := []struct {
		name     string
		body     string
		wantDebt bool
	}{
		{
			name:     "order payment uuid",
			body:     `{"order_id":"00000000-0000-0000-0000-000000000001"}`,
			wantDebt: false,
		},
		{
			name:     "midtrans test notification",
			body:     `{"order_id":"payment_notif_test_123"}`,
			wantDebt: false,
		},
		{
			name:     "debt payment prefix",
			body:     `{"order_id":"debt-00000000-0000-0000-0000-000000000001"}`,
			wantDebt: true,
		},
		{
			name:     "body bukan json",
			body:     `bukan-json`,
			wantDebt: false,
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			var orderCalled, debtCalled bool
			router := gin.New()
			router.POST("/webhooks/payments/:provider", paymentWebhook(
				func(ctx *gin.Context) {
					orderCalled = true
					ctx.Status(http.StatusOK)
				},
				func(ctx *gin.Context) {
					debtCalled = true
					ctx.Status(http.StatusOK)
				},
			))

			req := httptest.NewRequest(http.MethodPost, "/webhooks/payments/midtrans", strings.NewReader(tc.body))
			w := httptest.NewRecorder()
			router.ServeHTTP(w, req)

			if debtCalled != tc.wantDebt {
				t.Fatalf("debtCalled = %v, want %v", debtCalled, tc.wantDebt)
			}
			if orderCalled == tc.wantDebt {
				t.Fatalf("orderCalled = %v, want %v", orderCalled, !tc.wantDebt)
			}
		})
	}
}
