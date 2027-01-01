package domain

import (
	"context"
	"time"

	"github.com/google/uuid"
)

type Type string

const (
	TypeDebtOverdue    Type = "debt_overdue"
	TypeLowStock       Type = "low_stock"
	TypePaymentPending Type = "payment_pending"
)

type Severity string

const (
	SeverityDanger  Severity = "danger"
	SeverityWarning Severity = "warning"
	SeverityInfo    Severity = "info"
)

type Notification struct {
	Type        Type
	Severity    Severity
	Title       string
	Message     string
	ReferenceID uuid.UUID
}

type LowStockProduct struct {
	ProductID   uuid.UUID
	Name        string
	Stok        int
	StokMinimum int
	Satuan      string
}

type OverdueDebt struct {
	DebtID          uuid.UUID
	CustomerName    string
	RemainingAmount float64
	DueDate         time.Time
}

type PendingPayment struct {
	PaymentID uuid.UUID
	OrderID   uuid.UUID
	Metode    string
	Amount    float64
	CreatedAt time.Time
}

type Repository interface {
	FindLowStockProducts(ctx context.Context, limit int) ([]LowStockProduct, error)
	FindOverdueDebts(ctx context.Context, userPhone, today string, limit int) ([]OverdueDebt, error)
	FindPendingPayments(ctx context.Context, userPhone string, limit int) ([]PendingPayment, error)
}
