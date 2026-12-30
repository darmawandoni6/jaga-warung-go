package domain

import (
	"jaga-warung-go/internal/shared/apperr"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type ProductModel struct {
	ID          uuid.UUID `gorm:"type:uuid;primaryKey"`
	Name        string    `gorm:"size:200;not null" `
	Barcode     *string   `gorm:"uniqueIndex;size:64;omitempty"`
	HargaModal  float64   `gorm:"not null;default:0" `
	HargaJual   float64   `gorm:"not null;default:0" `
	Stok        int       `gorm:"not null;default:0" `
	StokMinimum int       `gorm:"not null;default:0" `
	Satuan      string    `gorm:"size:20;not null;default:pcs" `
	Aktif       bool      `gorm:"not null;default:true"`
	CategoryID  uuid.UUID `gorm:"type:uuid;not null;index"`
	Category    *Category `gorm:"foreignKey:CategoryID;omitempty"`

	CreatedAt time.Time
	UpdatedAt time.Time
}

func (ProductModel) TableName() string {
	return "products"
}

func (p *ProductModel) BeforeCreate(*gorm.DB) error {
	if p.ID == uuid.Nil {
		id, err := uuid.NewV7()
		if err != nil {
			return err
		}
		p.ID = id
	}
	return nil
}

type Product struct {
	ID          uuid.UUID
	Name        string
	Barcode     *string
	HargaModal  float64
	HargaJual   float64
	Stok        int
	StokMinimum int
	Satuan      string
	Aktif       bool
	CategoryID  uuid.UUID
}

var (
	ErrProductNotFound      = apperr.New(apperr.CodeNotFound, "product tidak ditemukan")
	ErrProductBarcodeExists = apperr.New(apperr.CodeAlreadyExists, "product barcode sudah ada")
	ErrProductInactive      = apperr.New(apperr.CodeInvalidInput, "product tidak aktif")
)
