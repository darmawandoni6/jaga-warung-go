package service

import (
	"context"
	"errors"
	"testing"
	"time"

	"jaga-warung-go/internal/module/order/domain"
	paymentDTO "jaga-warung-go/internal/module/order/dto/payment"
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
	called   bool
	payments []domain.Payment
	filter   domain.PaymentFilter
}

func (r *stubPaymentRepo) Create(context.Context, *domain.Payment) error { return nil }
func (r *stubPaymentRepo) FindByID(context.Context, uuid.UUID) (*domain.Payment, error) {
	r.called = true
	return nil, domain.ErrPaymentNotFound
}
func (r *stubPaymentRepo) FindByIDForUpdate(context.Context, uuid.UUID) (*domain.Payment, error) {
	return nil, domain.ErrPaymentNotFound
}
func (r *stubPaymentRepo) FindByOrderID(context.Context, uuid.UUID) ([]domain.Payment, error) {
	return r.payments, nil
}
func (r *stubPaymentRepo) FindAll(_ context.Context, filter domain.PaymentFilter) ([]domain.Payment, int64, error) {
	r.filter = filter
	return r.payments, int64(len(r.payments)), nil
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

type stubOrderRepo struct {
	order *domain.Order
	err   error
}

func (r *stubOrderRepo) Create(context.Context, *domain.Order) error { return nil }
func (r *stubOrderRepo) FindByID(context.Context, uuid.UUID) (*domain.Order, error) {
	if r.err != nil {
		return nil, r.err
	}
	return r.order, nil
}
func (r *stubOrderRepo) FindByIDForUpdate(context.Context, uuid.UUID) (*domain.Order, error) {
	return r.FindByID(context.Background(), uuid.Nil)
}
func (r *stubOrderRepo) FindAll(context.Context, domain.OrderFilter) ([]domain.Order, int64, error) {
	return nil, 0, nil
}
func (r *stubOrderRepo) ReplaceItemsAndTotal(context.Context, *domain.Order) error { return nil }
func (r *stubOrderRepo) RemoveItemsAndTotal(context.Context, uuid.UUID, []uuid.UUID, float64) error {
	return nil
}
func (r *stubOrderRepo) UpdateStatus(context.Context, uuid.UUID, domain.OrderStatus, *time.Time) error {
	return nil
}

func TestListOrderPaymentsChecksOrderAndReturnsPayments(t *testing.T) {
	orderID := uuid.New()
	paymentID := uuid.New()
	svc := &PaymentService{
		orderRepo:   &stubOrderRepo{order: &domain.Order{ID: orderID}},
		paymentRepo: &stubPaymentRepo{payments: []domain.Payment{{ID: paymentID, OrderID: orderID}}},
	}

	payments, err := svc.ListOrderPayments(context.Background(), orderID)
	if err != nil {
		t.Fatalf("ListOrderPayments() error = %v", err)
	}
	if len(payments) != 1 || payments[0].ID != paymentID {
		t.Fatalf("payments = %+v", payments)
	}

	svc.orderRepo = &stubOrderRepo{err: domain.ErrOrderNotFound}
	if _, err := svc.ListOrderPayments(context.Background(), orderID); !errors.Is(err, domain.ErrOrderNotFound) {
		t.Fatalf("missing order error = %v, want ErrOrderNotFound", err)
	}
}

func TestListPaymentsScopesUserAndFilters(t *testing.T) {
	paymentRepo := &stubPaymentRepo{payments: []domain.Payment{{ID: uuid.New()}}}
	svc := &PaymentService{paymentRepo: paymentRepo}
	status := "paid"
	metode := "qris"
	req := &paymentDTO.ListRequest{Status: &status, Metode: &metode, Page: 2, PerPage: 10}

	payments, total, err := svc.ListPayments(context.Background(), "08123456789", req)
	if err != nil {
		t.Fatalf("ListPayments() error = %v", err)
	}
	if len(payments) != 1 || total != 1 {
		t.Fatalf("payments = %+v total = %d", payments, total)
	}
	if paymentRepo.filter.UserPhone != "08123456789" || paymentRepo.filter.Page != 2 || paymentRepo.filter.PerPage != 10 {
		t.Fatalf("filter = %+v", paymentRepo.filter)
	}
	if paymentRepo.filter.Status == nil || *paymentRepo.filter.Status != domain.PaymentStatusPaid {
		t.Fatalf("status filter = %v", paymentRepo.filter.Status)
	}
	if paymentRepo.filter.Metode == nil || *paymentRepo.filter.Metode != domain.PaymentMethodQRIS {
		t.Fatalf("metode filter = %v", paymentRepo.filter.Metode)
	}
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
