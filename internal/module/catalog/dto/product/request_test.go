package product

import (
	"testing"

	"github.com/google/uuid"
)

func TestProductImageURLValidation(t *testing.T) {
	req := CreateProductRequest{
		Name:        "Indomie",
		Barcode:     "8992388101010",
		HargaModal:  2500,
		HargaJual:   3500,
		Stok:        10,
		StokMinimum: 1,
		CategoryID:  uuid.New(),
		ImageURL:    "  https://example.com/indomie.png  ",
	}
	req.Normalize()
	if req.ImageURL != "https://example.com/indomie.png" {
		t.Fatalf("normalized image_url = %q", req.ImageURL)
	}
	if err := req.Validate(); err != nil {
		t.Fatalf("valid image URL error = %v", err)
	}

	req.ImageURL = "bukan-url"
	if err := req.Validate(); err == nil {
		t.Fatal("invalid image URL should fail")
	}
}
