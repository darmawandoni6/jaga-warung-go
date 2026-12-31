package domain

import (
	"context"
	"jaga-warung-go/internal/shared/apperr"
	"math"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type DebtStatus string

const (
	DebtStatusActive DebtStatus = "active"
	DebtStatusPaid   DebtStatus = "paid"
)

type DebtModel struct {
	ID              uuid.UUID  `gorm:"type:uuid;primaryKey"`
	UserPhone       string     `gorm:"type:varchar(20);not null;index"`
	CustomerName    string     `gorm:"type:varchar(200);not null"`
	CustomerPhone   string     `gorm:"type:varchar(20);not null"`
	Amount          float64    `gorm:"not null;default:0"`
	RemainingAmount float64    `gorm:"not null;default:0"`
	DueDate         time.Time  `gorm:"type:date;not null"`
	Reason          *string    `gorm:"type:varchar(255)"`
	Status          DebtStatus `gorm:"type:varchar(20);not null;default:active"`
	PaidAt          *time.Time `gorm:"type:timestamptz"`
	CreatedAt       time.Time
	UpdatedAt       time.Time
}

func (DebtModel) TableName() string {
	return "debts"
}

func (m *DebtModel) BeforeCreate(*gorm.DB) error {
	if m.ID == uuid.Nil {
		id, err := uuid.NewV7()
		if err != nil {
			return err
		}
		m.ID = id
	}
	if m.Status == "" {
		m.Status = DebtStatusActive
	}
	return nil
}

type Debt struct {
	ID              uuid.UUID
	UserPhone       string
	CustomerName    string
	CustomerPhone   string
	Amount          float64
	RemainingAmount float64
	DueDate         time.Time
	Reason          *string
	Status          DebtStatus
	PaidAt          *time.Time
	Payments        []DebtPayment
	CreatedAt       time.Time
	UpdatedAt       time.Time
}

type DebtFilter struct {
	UserPhone string
	Status    *DebtStatus
	Search    string
	Page      int
	PerPage   int
}

var (
	ErrDebtNotFound      = apperr.New(apperr.CodeNotFound, "utang tidak ditemukan")
	ErrDebtInvalidAmount = apperr.New(apperr.CodeInvalidInput, "jumlah utang harus lebih besar dari 0")
	ErrDebtAlreadyPaid   = apperr.New(apperr.CodeInvalidInput, "utang sudah lunas")
)

type DebtRepository interface {
	Create(ctx context.Context, debt *Debt) error
	FindByID(ctx context.Context, id uuid.UUID) (*Debt, error)
	FindByIDForUpdate(ctx context.Context, id uuid.UUID) (*Debt, error)
	FindAll(ctx context.Context, filter DebtFilter) ([]Debt, int64, error)
	UpdatePaymentState(ctx context.Context, id uuid.UUID, remaining float64, status DebtStatus, paidAt *time.Time) error
}

var jakartaTime = time.FixedZone("WIB", 7*60*60)

func (d *Debt) IsPaid() bool {
	return d.Status == DebtStatusPaid
}

func (d *Debt) IsOverdue(now time.Time) bool {
	if d.IsPaid() {
		return false
	}
	due := d.DueDate.In(jakartaTime).Format("2006-01-02")
	today := now.In(jakartaTime).Format("2006-01-02")
	return due < today
}

func (d *Debt) ValidatePaymentAmount(amount float64) error {
	if d.IsPaid() {
		return ErrDebtAlreadyPaid
	}
	if amount <= 0 || math.Round(amount*100) > math.Round(d.RemainingAmount*100) {
		return ErrDebtPaymentInvalidAmount
	}
	return nil
}

func (m *DebtModel) FromDomain(debt *Debt) {
	m.ID = debt.ID
	m.UserPhone = debt.UserPhone
	m.CustomerName = debt.CustomerName
	m.CustomerPhone = debt.CustomerPhone
	m.Amount = debt.Amount
	m.RemainingAmount = debt.RemainingAmount
	m.DueDate = debt.DueDate
	m.Reason = debt.Reason
	m.Status = debt.Status
	m.PaidAt = debt.PaidAt
	m.CreatedAt = debt.CreatedAt
	m.UpdatedAt = debt.UpdatedAt
}

func (m *DebtModel) ToDomain(debt *Debt) {
	debt.ID = m.ID
	debt.UserPhone = m.UserPhone
	debt.CustomerName = m.CustomerName
	debt.CustomerPhone = m.CustomerPhone
	debt.Amount = m.Amount
	debt.RemainingAmount = m.RemainingAmount
	debt.DueDate = m.DueDate
	debt.Reason = m.Reason
	debt.Status = m.Status
	debt.PaidAt = m.PaidAt
	debt.CreatedAt = m.CreatedAt
	debt.UpdatedAt = m.UpdatedAt
}
