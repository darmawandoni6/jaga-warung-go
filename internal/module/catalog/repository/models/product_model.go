package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Product struct {
	ID          uuid.UUID `gorm:"type:uuid;primaryKey" json:"id"`
	Name        string    `gorm:"size:200;not null" json:"name"`
	Barcode     *string   `gorm:"uniqueIndex;size:64" json:"barcode,omitempty"`
	HargaModal  float64   `gorm:"not null;default:0" json:"harga_modal"`
	HargaJual   float64   `gorm:"not null;default:0" json:"harga_jual"`
	Stok        int       `gorm:"not null;default:0" json:"stok"`
	StokMinimum int       `gorm:"not null;default:0" json:"stok_minimum"`
	Satuan      string    `gorm:"size:20;not null;default:pcs" json:"satuan"`
	Aktif       bool      `gorm:"not null;default:true" json:"aktif"`
	CategoryID  uuid.UUID `gorm:"type:uuid;not null;index" json:"category_id"`
	Category    *Category `gorm:"foreignKey:CategoryID" json:"category,omitempty"`

	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

func (Product) TableName() string {
	return "products"
}

func (p *Product) BeforeCreate(*gorm.DB) error {
	if p.ID == uuid.Nil {
		p.ID = uuid.New()
	}
	return nil
}
