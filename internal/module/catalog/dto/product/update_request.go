package product

import (
	"jaga-warung-go/internal/shared/httpx"
	"strings"

	"github.com/google/uuid"
)

type UpdateRequest struct {
	Name        string    `json:"name" validate:"required,max=200"`
	Barcode     string    `json:"barcode" validate:"required,max=64"`
	ImageURL    string    `json:"image_url" validate:"omitempty,url,max=500"`
	HargaModal  float64   `json:"harga_modal" validate:"gte=0"`
	HargaJual   float64   `json:"harga_jual" validate:"required,gt=0"`
	Stok        int       `json:"stok" validate:"gte=0"`
	StokMinimum int       `json:"stok_minimum" validate:"gte=0"`
	Satuan      string    `json:"satuan" validate:"required,max=20"`
	Aktif       *bool     `json:"aktif" validate:"required"`
	CategoryID  uuid.UUID `json:"category_id" validate:"required"`
}

func (r *UpdateRequest) Normalize() {
	r.Name = strings.TrimSpace(r.Name)
	r.Barcode = strings.TrimSpace(r.Barcode)
	r.ImageURL = strings.TrimSpace(r.ImageURL)
	r.Satuan = strings.TrimSpace(r.Satuan)
}

func (r UpdateRequest) Validate() error {
	return httpx.Validate(r)
}
