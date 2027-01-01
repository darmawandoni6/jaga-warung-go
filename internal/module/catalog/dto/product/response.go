package product

import (
	"jaga-warung-go/internal/module/catalog/domain"
	"jaga-warung-go/internal/module/catalog/dto/category"

	"github.com/google/uuid"
)

type Response struct {
	ID          uuid.UUID          `json:"id"`
	Name        string             `json:"name"`
	Barcode     string             `json:"barcode"`
	ImageURL    string             `json:"image_url"`
	HargaModal  float64            `json:"harga_modal"`
	HargaJual   float64            `json:"harga_jual"`
	Stok        int                `json:"stok"`
	StokMinimum int                `json:"stok_minimum"`
	Satuan      string             `json:"satuan"`
	Aktif       bool               `json:"aktif"`
	CategoryID  uuid.UUID          `json:"category_id"`
	Category    *category.Response `json:"category"`
}

type ListResponse struct {
	List      []Response `json:"list"`
	Total     int64      `json:"total"`
	Page      int        `json:"page"`
	PerPage   int        `json:"per_page"`
	TotalPage int        `json:"total_page"`
}

func ToResponse(p *domain.Product) Response {

	var catResp *category.Response
	if p.Category != nil {
		res := category.ToResponse(p.Category)
		catResp = &res
	}

	return Response{
		ID:          p.ID,
		Name:        p.Name,
		Barcode:     p.Barcode,
		ImageURL:    p.ImageURL,
		HargaModal:  p.HargaModal,
		HargaJual:   p.HargaJual,
		Stok:        p.Stok,
		StokMinimum: p.StokMinimum,
		Satuan:      p.Satuan,
		Aktif:       p.Aktif,
		CategoryID:  p.CategoryID,
		Category:    catResp,
	}
}

func ToListResponse(products []domain.Product, total int64, page, perPage int) ListResponse {
	list := make([]Response, len(products))
	for i, p := range products {
		list[i] = ToResponse(&p)
	}

	totalPage := int(total / int64(perPage))
	if total%int64(perPage) != 0 {
		totalPage++
	}

	return ListResponse{
		List:      list,
		Total:     total,
		Page:      page,
		PerPage:   perPage,
		TotalPage: totalPage,
	}
}
