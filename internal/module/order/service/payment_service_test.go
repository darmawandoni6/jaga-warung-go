package service

import (
	"context"
	"errors"
	"testing"
	"time"

	"jaga-warung-go/internal/module/order/domain"
	gatewayProvider "jaga-warung-go/internal/module/payment-gateway/provider"

	"github.com/google/uuid"
)

type stubNotificationGateway struct {
	notification *gatewayProvider.Notification
	err          error
}

func (g stubNotificationGateway) Name() string { return "midtrans" }
func (g stubNotificationGateway) CreateQRIS(context.Context, gatewayProvider.QRISChargeInput) (*gatewayProvider.QRISChargeResult, error) {
	return nil, nil
}
func (g stubNotificationGateway) Cancel(context.Context, string) error { return nil }
func (g stubNotificationGateway) GetStatus(context.Context, string) (*gatewayProvider.GatewayStatus, error) {
	return nil, nil
}
func (g stubNotificationGateway) VerifyNotification([]byte) (*gatewayProvider.Notification, error) {
	return g.notification, g.err
}

type stubPaymentRepo struct {
	called bool
}

func (r *stubPaymentRepo) Create(context.Context, *domain.Payment) error { return nil }
func (r *stubPaymentRepo) FindByID(context.Context, uuid.UUID) (*domain.Payment, error) {
	r.called = true
	return nil, domain.ErrPaymentNotFound
}
func (r *stubPaymentRepo) FindByIDForUpdate(context.Context, uuid.UUID) (*domain.Payment, error) {
	return nil, domain.ErrPaymentNotFound
}
func (r *stubPaymentRepo) UpdateStatus(context.Context, uuid.UUID, domain.PaymentStatus, *time.Time, *string) error {
	return nil
}
func (r *stubPaymentRepo) UpdateGatewayCharge(context.Context, uuid.UUID, domain.PaymentGatewayCharge) error {
	return nil
}
func (r *stubPaymentRepo) UpdateGatewayStatus(context.Context, uuid.UUID, string) error {
	return nil
}

func TestHandleGatewayNotificationAcksUnknownOrders(t *testing.T) {
	repo := &stubPaymentRepo{}
	cases := []struct {
		name         string
		gateway      stubNotificationGateway
		wantErr      bool
		wantRepoCall bool
	}{
		{
			name: "midtrans test notification order id",
			gateway: stubNotificationGateway{notification: &gatewayProvider.Notification{
				OrderID: "payment_notif_test_123",
			}},
		},
		{
			name: "valid uuid unknown payment",
			gateway: stubNotificationGateway{notification: &gatewayProvider.Notification{
				OrderID: "00000000-0000-0000-0000-000000000001",
			}},
			wantRepoCall: true,
		},
		{
			name:    "invalid signature still rejected",
			gateway: stubNotificationGateway{err: gatewayProvider.ErrInvalidSignature},
			wantErr: true,
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			repo.called = false
			svc := &PaymentService{
				paymentRepo: repo,
				gateways:    gatewayProvider.NewRegistry("midtrans", tc.gateway),
			}
			err := svc.HandleGatewayNotification(context.Background(), "midtrans", []byte(`{}`))
			if tc.wantErr != (err != nil) {
				t.Fatalf("error = %v, wantErr %v", err, tc.wantErr)
			}
			if tc.wantErr && !errors.Is(err, gatewayProvider.ErrInvalidSignature) {
				t.Fatalf("error = %v, want ErrInvalidSignature", err)
			}
			if repo.called != tc.wantRepoCall {
				t.Fatalf("payment repo called = %v, want %v", repo.called, tc.wantRepoCall)
			}
		})
	}
}

func TestSameAmountComparesRupiahCents(t *testing.T) {
	cases := []struct {
		gross  string
		amount float64
		want   bool
	}{
		{"15000.00", 15000, true},
		{"15000", 15000, true},
		{"15000.50", 15000.5, true},
		{"15000.00", 15001, false},
		{"", 15000, false},
		{"abc", 15000, false},
	}
	for _, tc := range cases {
		if got := sameAmount(tc.gross, tc.amount); got != tc.want {
			t.Fatalf("sameAmount(%q, %v) = %v, want %v", tc.gross, tc.amount, got, tc.want)
		}
	}
}
