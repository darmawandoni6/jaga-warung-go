package service

import (
	"context"
	"strings"
	"testing"
	"time"

	"jaga-warung-go/internal/module/notification/domain"

	"github.com/google/uuid"
)

type stubNotificationRepo struct {
	debts    []domain.OverdueDebt
	products []domain.LowStockProduct
	payments []domain.PendingPayment

	phone string
	today string
	limit int
}

func (r *stubNotificationRepo) FindLowStockProducts(_ context.Context, limit int) ([]domain.LowStockProduct, error) {
	r.limit = limit
	return r.products, nil
}

func (r *stubNotificationRepo) FindOverdueDebts(_ context.Context, userPhone, today string, limit int) ([]domain.OverdueDebt, error) {
	r.phone = userPhone
	r.today = today
	r.limit = limit
	return r.debts, nil
}

func (r *stubNotificationRepo) FindPendingPayments(_ context.Context, userPhone string, limit int) ([]domain.PendingPayment, error) {
	r.phone = userPhone
	r.limit = limit
	return r.payments, nil
}

func TestListBuildsDerivedNotifications(t *testing.T) {
	debtID := uuid.New()
	productID := uuid.New()
	paymentID := uuid.New()
	repo := &stubNotificationRepo{
		debts: []domain.OverdueDebt{{
			DebtID: debtID, CustomerName: "Budi", RemainingAmount: 125000,
			DueDate: time.Date(2026, 12, 20, 0, 0, 0, 0, time.UTC),
		}},
		products: []domain.LowStockProduct{{
			ProductID: productID, Name: "Indomie", Stok: 2, StokMinimum: 10, Satuan: "pcs",
		}},
		payments: []domain.PendingPayment{{
			PaymentID: paymentID, OrderID: uuid.New(), Metode: "qris", Amount: 35000,
		}},
	}
	svc := NewService(repo)
	svc.now = func() time.Time { return time.Date(2026, 12, 31, 18, 0, 0, 0, time.UTC) }

	items, err := svc.List(context.Background(), "08123456789")
	if err != nil {
		t.Fatalf("List() error = %v", err)
	}
	if len(items) != 3 {
		t.Fatalf("len(items) = %d, want 3", len(items))
	}
	if repo.phone != "08123456789" || repo.today != "2027-01-01" || repo.limit != 10 {
		t.Fatalf("repo args phone=%q today=%q limit=%d", repo.phone, repo.today, repo.limit)
	}

	if items[0].Type != domain.TypeDebtOverdue || items[0].Severity != domain.SeverityDanger || items[0].ReferenceID != debtID {
		t.Fatalf("debt notification = %+v", items[0])
	}
	if !strings.Contains(items[0].Message, "Rp 125.000") || !strings.Contains(items[0].Message, "2026-12-20") {
		t.Fatalf("debt message = %q", items[0].Message)
	}
	if items[1].Type != domain.TypeLowStock || items[1].Severity != domain.SeverityWarning || items[1].ReferenceID != productID {
		t.Fatalf("low stock notification = %+v", items[1])
	}
	if items[2].Type != domain.TypePaymentPending || items[2].Severity != domain.SeverityInfo || items[2].ReferenceID != paymentID {
		t.Fatalf("payment notification = %+v", items[2])
	}
	if !strings.Contains(items[2].Message, "QRIS") || !strings.Contains(items[2].Message, "Rp 35.000") {
		t.Fatalf("payment message = %q", items[2].Message)
	}
}

func TestFormatIDR(t *testing.T) {
	cases := map[float64]string{
		0:       "0",
		999:     "999",
		1000:    "1.000",
		125000:  "125.000",
		1250000: "1.250.000",
		-125000: "-125.000",
	}
	for amount, want := range cases {
		if got := formatIDR(amount); got != want {
			t.Fatalf("formatIDR(%v) = %q, want %q", amount, got, want)
		}
	}
}
