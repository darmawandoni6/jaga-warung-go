package adjustmentstock

import (
	"jaga-warung-go/internal/module/inventory/domain"
	"time"

	"github.com/google/uuid"
)

type Response struct {
	ID            uuid.UUID                  `json:"id"`
	ProductID     uuid.UUID                  `json:"product_id"`
	Jumlah        int                        `json:"jumlah"`
	StokAwal      int                        `json:"stok_awal"`
	StokAkhir     int                        `json:"stok_akhir"`
	Jenis         domain.AdjustmentStockType `json:"jenis"`
	Alasan        string                     `json:"alasan"`
	ReferenceType *string                    `json:"reference_type"`
	ReferenceID   *uuid.UUID                 `json:"reference_id"`
	CreatedAt     time.Time                  `json:"created_at"`
	UpdatedAt     time.Time                  `json:"updated_at"`
}

type ListResponse struct {
	List      []Response `json:"list"`
	Total     int64      `json:"total"`
	Page      int        `json:"page"`
	PerPage   int        `json:"per_page"`
	TotalPage int        `json:"total_page"`
}

func ToResponse(adjustment *domain.AdjustmentStock) Response {
	return Response{
		ID:            adjustment.ID,
		ProductID:     adjustment.ProductID,
		Jumlah:        adjustment.Jumlah,
		StokAwal:      adjustment.StokAwal,
		StokAkhir:     adjustment.StokAkhir,
		Jenis:         adjustment.Jenis,
		Alasan:        adjustment.Alasan,
		ReferenceType: adjustment.ReferenceType,
		ReferenceID:   adjustment.ReferenceID,
		CreatedAt:     adjustment.CreatedAt,
		UpdatedAt:     adjustment.UpdatedAt,
	}
}

func ToListResponse(adjustments []domain.AdjustmentStock, total int64, page, perPage int) ListResponse {
	list := make([]Response, len(adjustments))
	for i := range adjustments {
		list[i] = ToResponse(&adjustments[i])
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
