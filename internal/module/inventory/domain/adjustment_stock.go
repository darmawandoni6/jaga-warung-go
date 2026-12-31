package domain

import (
	"context"
	"jaga-warung-go/internal/shared/apperr"
	"strings"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type AdjustmentStockType string

const (
	AdjustmentStockTypeIn  AdjustmentStockType = "masuk"
	AdjustmentStockTypeOut AdjustmentStockType = "keluar"
)

func (t AdjustmentStockType) Valid() bool {
	return t == AdjustmentStockTypeIn || t == AdjustmentStockTypeOut
}

type AdjustmentStockModel struct {
	ID            uuid.UUID           `gorm:"type:uuid;primaryKey"`
	ProductID     uuid.UUID           `gorm:"type:uuid;not null;index"`
	Jumlah        int                 `gorm:"not null"`
	StokAwal      int                 `gorm:"not null"`
	StokAkhir     int                 `gorm:"not null"`
	Jenis         AdjustmentStockType `gorm:"type:varchar(20);not null"`
	Alasan        string              `gorm:"type:varchar(255);not null"`
	ReferenceType *string             `gorm:"type:varchar(50)"`
	ReferenceID   *uuid.UUID          `gorm:"type:uuid"`
	CreatedAt     time.Time
	UpdatedAt     time.Time
}

func (AdjustmentStockModel) TableName() string {
	return "adjustment_stocks"
}

func (m *AdjustmentStockModel) BeforeCreate(*gorm.DB) error {
	if m.ID == uuid.Nil {
		id, err := uuid.NewV7()
		if err != nil {
			return err
		}
		m.ID = id
	}
	return nil
}

type AdjustmentStock struct {
	ID            uuid.UUID
	ProductID     uuid.UUID
	Jumlah        int
	StokAwal      int
	StokAkhir     int
	Jenis         AdjustmentStockType
	Alasan        string
	ReferenceType *string
	ReferenceID   *uuid.UUID
	CreatedAt     time.Time
	UpdatedAt     time.Time
}

var (
	ErrInvalidProductID      = apperr.New(apperr.CodeInvalidInput, "product id wajib diisi")
	ErrInvalidStokAwal       = apperr.New(apperr.CodeInvalidInput, "stok awal tidak boleh negatif")
	ErrInvalidAdjustmentType = apperr.New(apperr.CodeInvalidInput, "jenis adjustment tidak valid")
	ErrInvalidQuantity       = apperr.New(apperr.CodeInvalidInput, "jumlah harus lebih dari 0")
	ErrInsufficientStock     = apperr.New(apperr.CodeInvalidInput, "stok tidak mencukupi")
	ErrReasonRequired        = apperr.New(apperr.CodeInvalidInput, "alasan wajib diisi")
)

type AdjustmentStockRepository interface {
	Create(ctx context.Context, adjustment *AdjustmentStock) error
	FindAllByProduct(ctx context.Context, productID *uuid.UUID, page, perPage int) ([]AdjustmentStock, int64, error)
}

func NewAdjustmentStock(
	productID uuid.UUID,
	stokAwal int,
	jumlah int,
	jenis AdjustmentStockType,
	alasan string,
) (*AdjustmentStock, error) {
	adjustment := &AdjustmentStock{
		ProductID: productID,
		StokAwal:  stokAwal,
		Jumlah:    jumlah,
		Jenis:     jenis,
		Alasan:    strings.TrimSpace(alasan),
	}

	if err := adjustment.CalculateStokAkhir(); err != nil {
		return nil, err
	}

	return adjustment, nil
}

func (a *AdjustmentStock) Validate() error {
	if a.ProductID == uuid.Nil {
		return ErrInvalidProductID
	}
	if a.StokAwal < 0 {
		return ErrInvalidStokAwal
	}
	if a.Jumlah <= 0 {
		return ErrInvalidQuantity
	}
	if !a.Jenis.Valid() {
		return ErrInvalidAdjustmentType
	}
	if strings.TrimSpace(a.Alasan) == "" {
		return ErrReasonRequired
	}
	return nil
}

func (a *AdjustmentStock) CalculateStokAkhir() error {
	if err := a.Validate(); err != nil {
		return err
	}

	switch a.Jenis {
	case AdjustmentStockTypeIn:
		a.StokAkhir = a.StokAwal + a.Jumlah
	case AdjustmentStockTypeOut:
		a.StokAkhir = a.StokAwal - a.Jumlah
	}

	if a.StokAkhir < 0 {
		return ErrInsufficientStock
	}

	return nil
}

func (m *AdjustmentStockModel) FromDomain(adjustment *AdjustmentStock) {
	m.ID = adjustment.ID
	m.ProductID = adjustment.ProductID
	m.Jumlah = adjustment.Jumlah
	m.StokAwal = adjustment.StokAwal
	m.StokAkhir = adjustment.StokAkhir
	m.Jenis = adjustment.Jenis
	m.Alasan = adjustment.Alasan
	m.ReferenceType = adjustment.ReferenceType
	m.ReferenceID = adjustment.ReferenceID
	m.CreatedAt = adjustment.CreatedAt
	m.UpdatedAt = adjustment.UpdatedAt
}

func (m *AdjustmentStockModel) ToDomain(adjustment *AdjustmentStock) {
	adjustment.ID = m.ID
	adjustment.ProductID = m.ProductID
	adjustment.Jumlah = m.Jumlah
	adjustment.StokAwal = m.StokAwal
	adjustment.StokAkhir = m.StokAkhir
	adjustment.Jenis = m.Jenis
	adjustment.Alasan = m.Alasan
	adjustment.ReferenceType = m.ReferenceType
	adjustment.ReferenceID = m.ReferenceID
	adjustment.CreatedAt = m.CreatedAt
	adjustment.UpdatedAt = m.UpdatedAt
}
