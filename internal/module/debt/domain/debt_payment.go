package domain

import (
	"context"
	"jaga-warung-go/internal/shared/apperr"
	"strings"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type DebtPaymentMethod string

const (
	DebtPaymentMethodCash DebtPaymentMethod = "cash"
	DebtPaymentMethodQRIS DebtPaymentMethod = "qris"
)

type DebtPaymentStatus string

const (
	DebtPaymentStatusPending   DebtPaymentStatus = "pending"
	DebtPaymentStatusPaid      DebtPaymentStatus = "paid"
	DebtPaymentStatusCancelled DebtPaymentStatus = "cancelled"
	DebtPaymentStatusExpired   DebtPaymentStatus = "expired"
	DebtPaymentStatusFailed    DebtPaymentStatus = "failed"
)

const DebtGatewayOrderPrefix = "debt-"

func DebtGatewayOrderID(id uuid.UUID) string {
	return DebtGatewayOrderPrefix + id.String()
}

func ParseDebtGatewayOrderID(orderID string) (uuid.UUID, bool) {
	if !strings.HasPrefix(orderID, DebtGatewayOrderPrefix) {
		return uuid.Nil, false
	}
	id, err := uuid.Parse(strings.TrimPrefix(orderID, DebtGatewayOrderPrefix))
	if err != nil || id == uuid.Nil {
		return uuid.Nil, false
	}
	return id, true
}

type DebtPaymentModel struct {
	ID                   uuid.UUID         `gorm:"type:uuid;primaryKey"`
	DebtID               uuid.UUID         `gorm:"type:uuid;not null;index"`
	Amount               float64           `gorm:"not null;default:0"`
	Metode               DebtPaymentMethod `gorm:"type:varchar(20);not null"`
	Status               DebtPaymentStatus `gorm:"type:varchar(20);not null;default:pending"`
	Reason               *string           `gorm:"type:varchar(255)"`
	GatewayProvider      *string           `gorm:"type:varchar(30)"`
	GatewayTransactionID *string           `gorm:"type:varchar(100)"`
	GatewayStatus        *string           `gorm:"type:varchar(30)"`
	QRString             *string           `gorm:"type:text"`
	QRImageURL           *string           `gorm:"type:text"`
	ExpiresAt            *time.Time        `gorm:"type:timestamptz"`
	PaidAt               *time.Time        `gorm:"type:timestamptz"`
	CreatedAt            time.Time
	UpdatedAt            time.Time
}

func (DebtPaymentModel) TableName() string {
	return "debt_payments"
}

func (m *DebtPaymentModel) BeforeCreate(*gorm.DB) error {
	if m.ID == uuid.Nil {
		id, err := uuid.NewV7()
		if err != nil {
			return err
		}
		m.ID = id
	}
	return nil
}

type DebtPayment struct {
	ID                   uuid.UUID
	DebtID               uuid.UUID
	Amount               float64
	Metode               DebtPaymentMethod
	Status               DebtPaymentStatus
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

type DebtPaymentGatewayCharge struct {
	TransactionID string
	Status        string
	QRString      string
	QRImageURL    string
	ExpiresAt     *time.Time
}

var (
	ErrDebtPaymentNotFound                = apperr.New(apperr.CodeNotFound, "pembayaran utang tidak ditemukan")
	ErrDebtPaymentInvalidMethod           = apperr.New(apperr.CodeInvalidInput, "metode pembayaran tidak valid")
	ErrDebtPaymentInvalidAmount           = apperr.New(apperr.CodeInvalidInput, "jumlah cicilan tidak valid")
	ErrDebtPaymentQRISAmountMustBeInteger = apperr.New(apperr.CodeInvalidInput, "jumlah cicilan QRIS harus bilangan bulat")
	ErrDebtPaymentPendingExists           = apperr.New(apperr.CodeAlreadyExists, "pembayaran pending untuk utang ini sudah ada")
	ErrDebtPaymentNotPending              = apperr.New(apperr.CodeInvalidInput, "pembayaran utang tidak dalam status pending")
	ErrDebtPaymentNotQRIS                 = apperr.New(apperr.CodeInvalidInput, "pembayaran utang bukan QRIS")
	ErrDebtPaymentGatewayUnavailable      = apperr.New(apperr.CodeInvalidInput, "gateway pembayaran tidak tersedia")
)

type DebtPaymentRepository interface {
	Create(ctx context.Context, payment *DebtPayment) error
	FindByID(ctx context.Context, id uuid.UUID) (*DebtPayment, error)
	FindByIDForUpdate(ctx context.Context, id uuid.UUID) (*DebtPayment, error)
	FindByDebtID(ctx context.Context, debtID uuid.UUID) ([]DebtPayment, error)
	UpdateStatus(ctx context.Context, id uuid.UUID, status DebtPaymentStatus, paidAt *time.Time, reason *string) error
	UpdateGatewayCharge(ctx context.Context, id uuid.UUID, charge DebtPaymentGatewayCharge) error
	UpdateGatewayStatus(ctx context.Context, id uuid.UUID, gatewayStatus string) error
}

func (m DebtPaymentMethod) IsValid() bool {
	return m == DebtPaymentMethodCash || m == DebtPaymentMethodQRIS
}

func (p *DebtPayment) IsPending() bool {
	return p.Status == DebtPaymentStatusPending
}

func (m *DebtPaymentModel) FromDomain(payment *DebtPayment) {
	m.ID = payment.ID
	m.DebtID = payment.DebtID
	m.Amount = payment.Amount
	m.Metode = payment.Metode
	m.Status = payment.Status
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

func (m *DebtPaymentModel) ToDomain(payment *DebtPayment) {
	payment.ID = m.ID
	payment.DebtID = m.DebtID
	payment.Amount = m.Amount
	payment.Metode = m.Metode
	payment.Status = m.Status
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
