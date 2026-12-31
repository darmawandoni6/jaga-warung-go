package payment

import (
	"jaga-warung-go/internal/module/order/domain"
	"jaga-warung-go/internal/shared/httpx"
	"strings"
)

type CreateRequest struct {
	Metode domain.PaymentMethod `json:"metode" validate:"required,oneof=cash qris"`
}

func (r *CreateRequest) Normalize() {
	r.Metode = domain.PaymentMethod(strings.ToLower(strings.TrimSpace(string(r.Metode))))
}

func (r CreateRequest) Validate() error {
	return httpx.Validate(r)
}
