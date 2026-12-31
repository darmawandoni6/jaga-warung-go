package domain

import (
	"errors"
	"testing"
	"time"

	"github.com/google/uuid"
)

func TestDebtIsOverdue(t *testing.T) {
	now := time.Date(2026, 12, 31, 12, 0, 0, 0, jakartaTime)
	cases := []struct {
		name        string
		due         time.Time
		paid        bool
		wantOverdue bool
	}{
		{"kemarin", time.Date(2026, 12, 30, 0, 0, 0, 0, time.UTC), false, true},
		{"hari ini", time.Date(2026, 12, 31, 0, 0, 0, 0, time.UTC), false, false},
		{"besok", time.Date(2027, 1, 1, 0, 0, 0, 0, time.UTC), false, false},
		{"sudah lunas", time.Date(2026, 12, 30, 0, 0, 0, 0, time.UTC), true, false},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			status := DebtStatusActive
			if tc.paid {
				status = DebtStatusPaid
			}
			debt := &Debt{Status: status, DueDate: tc.due}
			if got := debt.IsOverdue(now); got != tc.wantOverdue {
				t.Fatalf("IsOverdue = %v, want %v", got, tc.wantOverdue)
			}
		})
	}
}

func TestDebtValidatePaymentAmount(t *testing.T) {
	cases := []struct {
		name    string
		debt    Debt
		amount  float64
		wantErr error
	}{
		{"cicilan sebagian", Debt{Status: DebtStatusActive, RemainingAmount: 50000}, 20000, nil},
		{"pelunasan penuh", Debt{Status: DebtStatusActive, RemainingAmount: 50000}, 50000, nil},
		{"nol", Debt{Status: DebtStatusActive, RemainingAmount: 50000}, 0, ErrDebtPaymentInvalidAmount},
		{"negatif", Debt{Status: DebtStatusActive, RemainingAmount: 50000}, -1, ErrDebtPaymentInvalidAmount},
		{"melebihi sisa", Debt{Status: DebtStatusActive, RemainingAmount: 50000}, 50000.01, ErrDebtPaymentInvalidAmount},
		{"sudah lunas", Debt{Status: DebtStatusPaid, RemainingAmount: 0}, 1000, ErrDebtAlreadyPaid},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			err := tc.debt.ValidatePaymentAmount(tc.amount)
			if !errors.Is(err, tc.wantErr) {
				t.Fatalf("error = %v, want %v", err, tc.wantErr)
			}
		})
	}
}

func TestDebtPaymentMethodIsValid(t *testing.T) {
	if !DebtPaymentMethodCash.IsValid() || !DebtPaymentMethodQRIS.IsValid() {
		t.Fatal("cash dan qris harus valid")
	}
	for _, method := range []DebtPaymentMethod{"", "transfer", "CASH"} {
		if method.IsValid() {
			t.Fatalf("%q harus invalid", method)
		}
	}
}

func TestDebtGatewayOrderID(t *testing.T) {
	id := uuid.MustParse("00000000-0000-0000-0000-000000000001")
	orderID := DebtGatewayOrderID(id)
	if orderID != "debt-00000000-0000-0000-0000-000000000001" {
		t.Fatalf("orderID = %q", orderID)
	}
	parsed, ok := ParseDebtGatewayOrderID(orderID)
	if !ok || parsed != id {
		t.Fatalf("parsed = %v, ok = %v", parsed, ok)
	}
	for _, invalid := range []string{"", "debt-", "debt-bukan-uuid", id.String(), "debt-00000000-0000-0000-0000-000000000000"} {
		if _, ok := ParseDebtGatewayOrderID(invalid); ok {
			t.Fatalf("%q harus invalid", invalid)
		}
	}
}
