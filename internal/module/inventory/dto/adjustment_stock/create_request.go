package adjustmentstock

import (
	"jaga-warung-go/internal/module/inventory/domain"
	"jaga-warung-go/internal/shared/httpx"
	"strings"

	"github.com/google/uuid"
)

type CreateRequest struct {
	ProductID uuid.UUID                  `json:"product_id" validate:"required"`
	Jumlah    int                        `json:"jumlah" validate:"gt=0"`
	Jenis     domain.AdjustmentStockType `json:"jenis" validate:"required,oneof=masuk keluar"`
	Alasan    string                     `json:"alasan" validate:"required,max=255"`
}

func (r *CreateRequest) Normalize() {
	r.Alasan = strings.TrimSpace(r.Alasan)
	r.Jenis = domain.AdjustmentStockType(strings.ToLower(strings.TrimSpace(string(r.Jenis))))
}

func (r CreateRequest) Validate() error {
	return httpx.Validate(r)
}
