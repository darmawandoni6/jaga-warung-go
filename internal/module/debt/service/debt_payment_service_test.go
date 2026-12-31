package service

import (
	"context"
	"errors"
	"testing"
	"time"

	"jaga-warung-go/internal/module/debt/domain"
	debtDTO "jaga-warung-go/internal/module/debt/dto/debt"
	gatewayProvider "jaga-warung-go/internal/module/payment-gateway/provider"

	"github.com/google/uuid"
)

func TestApplyPaidPayment(t *testing.T) {
	paidAt := time.Date(2026, 12, 31, 10, 0, 0, 0, time.UTC)

	t.Run("cicilan sebagian", func(t *testing.T) {
		debt := &domain.Debt{Status: domain.DebtStatusActive, RemainingAmount: 50000}
		if err := applyPaidPayment(debt, 20000, paidAt); err != nil {
			t.Fatalf("error = %v", err)
		}
		if debt.RemainingAmount != 30000 || debt.Status != domain.DebtStatusActive || debt.PaidAt != nil {
			t.Fatalf("debt = %+v", debt)
		}
	})

	t.Run("pelunasan penuh", func(t *testing.T) {
		debt := &domain.Debt{Status: domain.DebtStatusActive, RemainingAmount: 50000}
		if err := applyPaidPayment(debt, 50000, paidAt); err != nil {
			t.Fatalf("error = %v", err)
		}
		if debt.RemainingAmount != 0 || debt.Status != domain.DebtStatusPaid || debt.PaidAt == nil || !debt.PaidAt.Equal(paidAt) {
			t.Fatalf("debt = %+v", debt)
		}
	})

	t.Run("melebihi sisa", func(t *testing.T) {
		debt := &domain.Debt{Status: domain.DebtStatusActive, RemainingAmount: 50000}
		err := applyPaidPayment(debt, 60000, paidAt)
		if !errors.Is(err, domain.ErrDebtPaymentInvalidAmount) {
			t.Fatalf("error = %v, want ErrDebtPaymentInvalidAmount", err)
		}
		if debt.RemainingAmount != 50000 || debt.Status != domain.DebtStatusActive {
			t.Fatalf("debt berubah saat error: %+v", debt)
		}
	})
}

func TestCreatePaymentGuards(t *testing.T) {
	svc := &DebtPaymentService{}
	if _, _, err := svc.CreatePayment(context.Background(), "0812", uuid.Nil, &debtDTO.CreatePaymentRequest{
		Amount: 1000,
		Metode: "transfer",
	}); !errors.Is(err, domain.ErrDebtPaymentInvalidMethod) {
		t.Fatalf("method error = %v, want ErrDebtPaymentInvalidMethod", err)
	}

	svc.gateways = gatewayProvider.NewRegistry("midtrans")
	if _, _, err := svc.CreatePayment(context.Background(), "0812", uuid.Nil, &debtDTO.CreatePaymentRequest{
		Amount: 1000,
		Metode: domain.DebtPaymentMethodQRIS,
	}); !errors.Is(err, domain.ErrDebtPaymentGatewayUnavailable) {
		t.Fatalf("gateway error = %v, want ErrDebtPaymentGatewayUnavailable", err)
	}
}

func TestHandleGatewayNotification(t *testing.T) {
	paymentID := uuid.MustParse("00000000-0000-0000-0000-000000000001")

	cases := []struct {
		name         string
		gateway      stubDebtGateway
		wantErr      error
		wantRepoCall bool
	}{
		{
			name: "order id bukan debt di-ack",
			gateway: stubDebtGateway{notification: &gatewayProvider.Notification{
				OrderID: "payment_notif_test_123",
			}},
		},
		{
			name:    "signature invalid ditolak",
			gateway: stubDebtGateway{verifyErr: gatewayProvider.ErrInvalidSignature},
			wantErr: gatewayProvider.ErrInvalidSignature,
		},
		{
			name: "payment debt tidak ditemukan di-ack",
			gateway: stubDebtGateway{notification: &gatewayProvider.Notification{
				OrderID: domain.DebtGatewayOrderID(paymentID),
			}},
			wantRepoCall: true,
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			repo := &stubDebtPaymentRepo{findErr: domain.ErrDebtPaymentNotFound}
			svc := &DebtPaymentService{
				paymentRepo: repo,
				gateways:    gatewayProvider.NewRegistry("midtrans", tc.gateway),
			}
			err := svc.HandleGatewayNotification(context.Background(), "midtrans", []byte(`{}`))
			if !errors.Is(err, tc.wantErr) {
				t.Fatalf("error = %v, want %v", err, tc.wantErr)
			}
			if repo.called != tc.wantRepoCall {
				t.Fatalf("payment repo called = %v, want %v", repo.called, tc.wantRepoCall)
			}
		})
	}
}

func TestValidateDebtGatewayStatus(t *testing.T) {
	paymentID := uuid.MustParse("00000000-0000-0000-0000-000000000001")
	provider := "midtrans"
	payment := &domain.DebtPayment{
		ID:              paymentID,
		Amount:          20000,
		Metode:          domain.DebtPaymentMethodQRIS,
		GatewayProvider: &provider,
	}
	valid := &gatewayProvider.GatewayStatus{
		OrderID:           domain.DebtGatewayOrderID(paymentID),
		PaymentType:       "qris",
		TransactionStatus: "settlement",
		GrossAmount:       "20000.00",
	}
	if err := validateDebtGatewayStatus(payment, "midtrans", valid); err != nil {
		t.Fatalf("valid status error = %v", err)
	}

	cases := []struct {
		name   string
		status *gatewayProvider.GatewayStatus
	}{
		{"nil", nil},
		{"gross amount beda", &gatewayProvider.GatewayStatus{OrderID: valid.OrderID, PaymentType: "qris", GrossAmount: "21000.00"}},
		{"order id beda", &gatewayProvider.GatewayStatus{OrderID: "debt-lain", PaymentType: "qris", GrossAmount: "20000.00"}},
		{"payment type beda", &gatewayProvider.GatewayStatus{OrderID: valid.OrderID, PaymentType: "bank_transfer", GrossAmount: "20000.00"}},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if err := validateDebtGatewayStatus(payment, "midtrans", tc.status); !errors.Is(err, gatewayProvider.ErrInvalidNotification) {
				t.Fatalf("error = %v, want ErrInvalidNotification", err)
			}
		})
	}
}
