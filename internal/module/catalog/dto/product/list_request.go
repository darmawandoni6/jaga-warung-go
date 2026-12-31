package product

import (
	"jaga-warung-go/internal/shared/httpx"
	"strings"

	"github.com/google/uuid"
)

type ListRequest struct {
	Search     *string    `form:"search" json:"search"`
	CategoryID *uuid.UUID `form:"category_id,parser=encoding.TextUnmarshaler" json:"category_id"`
	Aktif      *bool      `form:"aktif" json:"aktif"`
	LowStock   *bool      `form:"low_stock" json:"low_stock"`
	Page       int        `form:"page" json:"page" validate:"gte=1"`
	PerPage    int        `form:"per_page" json:"per_page" validate:"gte=1,lte=100"`
	SortBy     *string    `form:"sort_by" json:"sort_by" validate:"required,oneof=name harga_jual stok created_at"`
	SortDir    *string    `form:"sort_dir" json:"sort_dir" validate:"required,oneof=asc desc"`
}

func (r *ListRequest) Normalize() {
	if r.Search != nil {
		s := strings.TrimSpace(*r.Search)
		r.Search = &s
	}
	if r.SortBy != nil {
		s := strings.ToLower(strings.TrimSpace(*r.SortBy))
		r.SortBy = &s
	}
	if r.SortDir != nil {
		s := strings.ToLower(strings.TrimSpace(*r.SortDir))
		r.SortDir = &s
	}
}

func (r *ListRequest) DefaultValue() {
	if r.Page == 0 {
		r.Page = 1
	}
	if r.PerPage == 0 {
		r.PerPage = 20
	}
	if r.SortBy == nil || *r.SortBy == "" {
		s := "created_at"
		r.SortBy = &s
	}
	if r.SortDir == nil || *r.SortDir == "" {
		s := "desc"
		r.SortDir = &s
	}
}

func (r ListRequest) Validate() error {
	return httpx.Validate(r)
}
