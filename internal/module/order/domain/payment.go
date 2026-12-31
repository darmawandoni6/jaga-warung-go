package domain

import (
	"context"
	"jaga-warung-go/internal/shared/apperr"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type PaymentMethod string

const (
	PaymentMethodCash PaymentMethod = "cash"
	PaymentMethodQRIS PaymentMethod = "qris"
)

type PaymentStatus string

const (
	PaymentStatusPending   PaymentStatus = "pending"
	PaymentStatusPaid      PaymentStatus = "paid"
	PaymentStatusCancelled PaymentStatus = "cancelled"
	PaymentStatusExpired   PaymentStatus = "expired"
	PaymentStatusFailed    PaymentStatus = "failed"
)

const PaymentReasonUserCancelled = "user_cancelled"

type PaymentModel struct {
	ID        uuid.UUID     `gorm:"type:uuid;primaryKey"`
	OrderID   uuid.UUID     `gorm:"type:uuid;not null;index"`
	Metode    PaymentMethod `gorm:"type:varchar(20);not null"`
	Status    PaymentStatus `gorm:"type:varchar(20);not null;default:pending"`
	Jumlah    float64       `gorm:"not null;default:0"`
	Reason    *string       `gorm:"type:varchar(255)"`
	PaidAt    *time.Time
	CreatedAt time.Time
	UpdatedAt time.Time
}

func (PaymentModel) TableName() string {
	return "payments"
}

func (m *PaymentModel) BeforeCreate(*gorm.DB) error {
	if m.ID == uuid.Nil {
		id, err := uuid.NewV7()
		if err != nil {
			return err
		}
		m.ID = id
	}
	return nil
}

type Payment struct {
	ID        uuid.UUID
	OrderID   uuid.UUID
	Metode    PaymentMethod
	Status    PaymentStatus
	Jumlah    float64
	Reason    *string
	PaidAt    *time.Time
	CreatedAt time.Time
	UpdatedAt time.Time
}

var (
	ErrPaymentNotFound      = apperr.New(apperr.CodeNotFound, "payment tidak ditemukan")
	ErrPaymentNotPending    = apperr.New(apperr.CodeInvalidInput, "payment tidak dalam status pending")
	ErrPaymentPendingExists = apperr.New(apperr.CodeAlreadyExists, "payment pending untuk order ini sudah ada")
)

type PaymentRepository interface {
	Create(ctx context.Context, payment *Payment) error
	FindByID(ctx context.Context, id uuid.UUID) (*Payment, error)
	FindByIDForUpdate(ctx context.Context, id uuid.UUID) (*Payment, error)
	UpdateStatus(ctx context.Context, id uuid.UUID, status PaymentStatus, paidAt *time.Time, reason *string) error
}

func (m *PaymentModel) FromDomain(payment *Payment) {
	m.ID = payment.ID
	m.OrderID = payment.OrderID
	m.Metode = payment.Metode
	m.Status = payment.Status
	m.Jumlah = payment.Jumlah
	m.Reason = payment.Reason
	m.PaidAt = payment.PaidAt
	m.CreatedAt = payment.CreatedAt
	m.UpdatedAt = payment.UpdatedAt
}

func (m *PaymentModel) ToDomain(payment *Payment) {
	payment.ID = m.ID
	payment.OrderID = m.OrderID
	payment.Metode = m.Metode
	payment.Status = m.Status
	payment.Jumlah = m.Jumlah
	payment.Reason = m.Reason
	payment.PaidAt = m.PaidAt
	payment.CreatedAt = m.CreatedAt
	payment.UpdatedAt = m.UpdatedAt
}

func (m PaymentMethod) IsValid() bool {
	return m == PaymentMethodCash || m == PaymentMethodQRIS
}
