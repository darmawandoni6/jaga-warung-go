package service

import (
	"context"
	"errors"
	"testing"
	"time"

	"jaga-warung-go/internal/module/debt/domain"
	debtDTO "jaga-warung-go/internal/module/debt/dto/debt"

	"github.com/google/uuid"
)

func TestDebtServiceCreateDebt(t *testing.T) {
	repo := &stubDebtRepo{}
	svc := NewDebtService(repo, nil)

	debt, err := svc.CreateDebt(context.Background(), "081234567890", &debtDTO.CreateRequest{
		CustomerName:  "Budi",
		CustomerPhone: "081298765432",
		Amount:        50000,
		DueDate:       "2026-01-31",
	})
	if err != nil {
		t.Fatalf("CreateDebt error = %v", err)
	}
	if repo.created != debt {
		t.Fatal("debt harus disimpan lewat repository")
	}
	if debt.UserPhone != "081234567890" || debt.CustomerName != "Budi" || debt.CustomerPhone != "081298765432" {
		t.Fatalf("debt identity = %+v", debt)
	}
	if debt.Amount != 50000 || debt.RemainingAmount != 50000 {
		t.Fatalf("amount = %v, remaining = %v", debt.Amount, debt.RemainingAmount)
	}
	if debt.Status != domain.DebtStatusActive {
		t.Fatalf("status = %q, want active", debt.Status)
	}
	wantDue := time.Date(2026, 1, 31, 0, 0, 0, 0, time.UTC)
	if !debt.DueDate.Equal(wantDue) {
		t.Fatalf("due date = %v, want %v", debt.DueDate, wantDue)
	}
}

func TestDebtServiceCreateDebtRejectsInvalidInput(t *testing.T) {
	svc := NewDebtService(&stubDebtRepo{}, nil)
	if _, err := svc.CreateDebt(context.Background(), "0812", &debtDTO.CreateRequest{Amount: 0, DueDate: "2026-01-31"}); !errors.Is(err, domain.ErrDebtInvalidAmount) {
		t.Fatalf("amount 0 error = %v, want ErrDebtInvalidAmount", err)
	}
	if _, err := svc.CreateDebt(context.Background(), "0812", &debtDTO.CreateRequest{Amount: 1000, DueDate: "31-01-2026"}); err == nil {
		t.Fatal("due date invalid harus ditolak")
	}
}

func TestDebtServiceGetDebtRejectsOtherUser(t *testing.T) {
	repo := &stubDebtRepo{debt: &domain.Debt{UserPhone: "081111111111"}}
	svc := NewDebtService(repo, nil)
	if _, err := svc.GetDebt(context.Background(), "082222222222", uuid.Nil); !errors.Is(err, domain.ErrDebtNotFound) {
		t.Fatalf("error = %v, want ErrDebtNotFound", err)
	}
}
