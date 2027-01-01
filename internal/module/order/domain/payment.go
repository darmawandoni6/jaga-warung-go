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

const (
	PaymentReasonUserCancelled     = "user_cancelled"
	PaymentReasonGatewayChargeFail = "gateway_charge_failed"
)

type PaymentModel struct {
	ID                   uuid.UUID     `gorm:"type:uuid;primaryKey"`
	OrderID              uuid.UUID     `gorm:"type:uuid;not null;index"`
	Metode               PaymentMethod `gorm:"type:varchar(20);not null"`
	Status               PaymentStatus `gorm:"type:varchar(20);not null;default:pending"`
	Jumlah               float64       `gorm:"not null;default:0"`
	Reason               *string       `gorm:"type:varchar(255)"`
	GatewayProvider      *string       `gorm:"type:varchar(30)"`
	GatewayTransactionID *string       `gorm:"type:varchar(100)"`
	GatewayStatus        *string       `gorm:"type:varchar(30)"`
	QRString             *string       `gorm:"type:text"`
	QRImageURL           *string       `gorm:"type:text"`
	ExpiresAt            *time.Time    `gorm:"type:timestamptz"`
	PaidAt               *time.Time
	CreatedAt            time.Time
	UpdatedAt            time.Time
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
	ID                   uuid.UUID
	OrderID              uuid.UUID
	Metode               PaymentMethod
	Status               PaymentStatus
	Jumlah               float64
	Reason               *string
	GatewayProvider      *string
	GatewayTransactionID *string
	GatewayStatus        *string
	QRString             *string
	QRImageURL           *string
	ExpiresAt            *time.Time
	PaidAt               *time.Time
	CreatedAt            time.Time
	UpdatedAt            time.Time
}

type PaymentFilter struct {
	UserPhone string
	Status    *PaymentStatus
	Metode    *PaymentMethod
	OrderID   *uuid.UUID
	Page      int
	PerPage   int
}

type PaymentGatewayCharge struct {
	TransactionID string
	Status        string
	QRString      string
	QRImageURL    string
	ExpiresAt     *time.Time
}

var (
	ErrPaymentNotFound                = apperr.New(apperr.CodeNotFound, "payment tidak ditemukan")
	ErrPaymentNotPending              = apperr.New(apperr.CodeInvalidInput, "payment tidak dalam status pending")
	ErrPaymentPendingExists           = apperr.New(apperr.CodeAlreadyExists, "payment pending untuk order ini sudah ada")
	ErrPaymentGatewayUnavailable      = apperr.New(apperr.CodeInvalidInput, "gateway pembayaran tidak tersedia")
	ErrPaymentManualCompleteCashOnly  = apperr.New(apperr.CodeInvalidInput, "payment QRIS tidak dapat diselesaikan manual")
	ErrPaymentQRISAmountMustBeInteger = apperr.New(apperr.CodeInvalidInput, "total QRIS harus bilangan bulat")
	ErrPaymentNotQRIS                 = apperr.New(apperr.CodeInvalidInput, "payment bukan QRIS")
)

type PaymentRepository interface {
	Create(ctx context.Context, payment *Payment) error
	FindByID(ctx context.Context, id uuid.UUID) (*Payment, error)
	FindByIDForUpdate(ctx context.Context, id uuid.UUID) (*Payment, error)
	FindByOrderID(ctx context.Context, orderID uuid.UUID) ([]Payment, error)
	FindAll(ctx context.Context, filter PaymentFilter) ([]Payment, int64, error)
	UpdateStatus(ctx context.Context, id uuid.UUID, status PaymentStatus, paidAt *time.Time, reason *string) error
	UpdateGatewayCharge(ctx context.Context, id uuid.UUID, charge PaymentGatewayCharge) error
	UpdateGatewayStatus(ctx context.Context, id uuid.UUID, gatewayStatus string) error
}

func (m *PaymentModel) FromDomain(payment *Payment) {
	m.ID = payment.ID
	m.OrderID = payment.OrderID
	m.Metode = payment.Metode
	m.Status = payment.Status
	m.Jumlah = payment.Jumlah
	m.Reason = payment.Reason
	m.GatewayProvider = payment.GatewayProvider
	m.GatewayTransactionID = payment.GatewayTransactionID
	m.GatewayStatus = payment.GatewayStatus
	m.QRString = payment.QRString
	m.QRImageURL = payment.QRImageURL
	m.ExpiresAt = payment.ExpiresAt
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
	payment.GatewayProvider = m.GatewayProvider
	payment.GatewayTransactionID = m.GatewayTransactionID
	payment.GatewayStatus = m.GatewayStatus
	payment.QRString = m.QRString
	payment.QRImageURL = m.QRImageURL
	payment.ExpiresAt = m.ExpiresAt
	payment.PaidAt = m.PaidAt
	payment.CreatedAt = m.CreatedAt
	payment.UpdatedAt = m.UpdatedAt
}

func (m PaymentMethod) IsValid() bool {
	return m == PaymentMethodCash || m == PaymentMethodQRIS
}
