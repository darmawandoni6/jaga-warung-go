package category

import (
	"jaga-warung-go/internal/shared/httpx"
	"strings"

	"github.com/google/uuid"
)

type UpdateRequest struct {
	ID   uuid.UUID `json:"id" validate:"required"`
	Name string    `json:"name" validate:"required,max=100"`
}

func (r *UpdateRequest) Normalize() {
	r.Name = strings.TrimSpace(r.Name)
}

func (r UpdateRequest) Validate() error {
	return httpx.Validate(r)
}
