package product

import (
	"jaga-warung-go/internal/shared/httpx"
	"strings"

	"github.com/google/uuid"
)

type CreateProductRequest struct {
	Name        string    `json:"name" validate:"required,max=200"`
	Barcode     string    `json:"barcode" validate:"required,max=64"`
	ImageURL    string    `json:"image_url" validate:"omitempty,url,max=500"`
	HargaModal  float64   `json:"harga_modal" validate:"required,gte=0"`
	HargaJual   float64   `json:"harga_jual" validate:"required,gt=0"`
	Stok        int       `json:"stok" validate:"required,gte=0"`
	StokMinimum int       `json:"stok_minimum" validate:"required,gte=0"`
	Satuan      string    `json:"satuan" validate:"max=20"`
	Aktif       *bool     `json:"aktif"`
	CategoryID  uuid.UUID `json:"category_id" validate:"required"`
}

func (r *CreateProductRequest) Normalize() {
	r.Name = strings.TrimSpace(r.Name)
	r.Barcode = strings.TrimSpace(r.Barcode)
	r.ImageURL = strings.TrimSpace(r.ImageURL)
	if r.Satuan != "" {
		r.Satuan = strings.TrimSpace(r.Satuan)
	}
}

func (r CreateProductRequest) Validate() error {
	return httpx.Validate(r)
}
