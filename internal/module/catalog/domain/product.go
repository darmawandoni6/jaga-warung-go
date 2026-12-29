package domain

import (
	"jaga-warung-go/internal/shared/apperr"

	"github.com/google/uuid"
)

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
