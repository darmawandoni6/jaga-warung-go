package product

import (
	"jaga-warung-go/internal/module/catalog/domain"

	"github.com/google/uuid"
)

type OptionResponse struct {
	ID       uuid.UUID `json:"id"`
	Name     string    `json:"name"`
	Barcode  string    `json:"barcode"`
	ImageURL string    `json:"image_url"`
	Stok     int       `json:"stok"`
	Satuan   string    `json:"satuan"`
}

type OptionListResponse struct {
	List  []OptionResponse `json:"list"`
	Total int              `json:"total"`
}

func ToOptionListResponse(products []domain.Product) OptionListResponse {
	list := make([]OptionResponse, len(products))
	for i, p := range products {
		list[i] = OptionResponse{
			ID:       p.ID,
			Name:     p.Name,
			Barcode:  p.Barcode,
			ImageURL: p.ImageURL,
			Stok:     p.Stok,
			Satuan:   p.Satuan,
		}
	}

	return OptionListResponse{
		List:  list,
		Total: len(list),
	}
}
