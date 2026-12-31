package order

import (
	"jaga-warung-go/internal/shared/httpx"
	"strings"
)

type ListRequest struct {
	Status  *string `form:"status" json:"status" validate:"omitempty,oneof=draft pending_payment paid"`
	Page    int     `form:"page" json:"page" validate:"gte=1"`
	PerPage int     `form:"per_page" json:"per_page" validate:"gte=1,lte=100"`
}

func (r *ListRequest) Normalize() {
	if r.Status != nil {
		s := strings.ToLower(strings.TrimSpace(*r.Status))
		r.Status = &s
	}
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
