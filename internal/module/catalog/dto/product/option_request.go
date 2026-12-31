package product

import "strings"

type OptionRequest struct {
	Search *string `form:"search" json:"search"`
}

func (r *OptionRequest) Normalize() {
	if r.Search != nil {
		s := strings.TrimSpace(*r.Search)
		r.Search = &s
	}
}
