package category

import (
	"jaga-warung-go/internal/shared/httpx"
	"strings"
)

type CreateRequest struct {
	Name string `json:"name" validate:"required,max=100"`
}

func (r *CreateRequest) Normalize() {
	r.Name = strings.TrimSpace(r.Name)
}

func (r CreateRequest) Validate() error {
	return httpx.Validate(r)
}
