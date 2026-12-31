package adjustmentstock

import (
	"jaga-warung-go/internal/shared/httpx"

	"github.com/google/uuid"
)

type ListRequest struct {
	ProductID *uuid.UUID `form:"product_id,parser=encoding.TextUnmarshaler" json:"product_id" validate:"omitempty"`
	Page      int        `form:"page" json:"page" validate:"gte=1"`
	PerPage   int        `form:"per_page" json:"per_page" validate:"gte=1,lte=100"`
}

func (r *ListRequest) DefaultValue() {
	if r.Page == 0 {
		r.Page = 1
	}
	if r.PerPage == 0 {
		r.PerPage = 20
	}
}

func (r ListRequest) Validate() error {
	return httpx.Validate(r)
}
