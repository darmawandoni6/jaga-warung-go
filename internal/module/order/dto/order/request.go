package order

import (
	"jaga-warung-go/internal/shared/httpx"
	"strings"

	"github.com/google/uuid"
)

type ItemRequest struct {
	ProductID uuid.UUID `json:"product_id" validate:"required"`
	Jumlah    int       `json:"jumlah" validate:"gt=0"`
}

type CreateRequest struct {
	CustomerName  *string       `json:"customer_name" validate:"omitempty,max=200"`
	CustomerPhone *string       `json:"customer_phone" validate:"omitempty,max=20"`
	Items         []ItemRequest `json:"items" validate:"required,min=1,dive"`
}

func (r *CreateRequest) Normalize() {
	r.CustomerName = normalizeOptional(r.CustomerName)
	r.CustomerPhone = normalizeOptional(r.CustomerPhone)
}

func (r CreateRequest) Validate() error {
	return httpx.Validate(r)
}

type UpdateRequest struct {
	CustomerName  *string       `json:"customer_name" validate:"omitempty,max=200"`
	CustomerPhone *string       `json:"customer_phone" validate:"omitempty,max=20"`
	Items         []ItemRequest `json:"items" validate:"required,min=1,dive"`
}

func (r *UpdateRequest) Normalize() {
	r.CustomerName = normalizeOptional(r.CustomerName)
	r.CustomerPhone = normalizeOptional(r.CustomerPhone)
}

func (r UpdateRequest) Validate() error {
	return httpx.Validate(r)
}

func normalizeOptional(value *string) *string {
	if value == nil {
		return nil
	}
	trimmed := strings.TrimSpace(*value)
	if trimmed == "" {
		return nil
	}
	return &trimmed
}
