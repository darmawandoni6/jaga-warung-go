package payment

import (
	"jaga-warung-go/internal/module/order/domain"
	"jaga-warung-go/internal/shared/httpx"
	"strings"
)

type CreateRequest struct {
	Metode  domain.PaymentMethod `json:"metode" validate:"required,oneof=cash qris"`
	Gateway string               `json:"gateway" validate:"omitempty,max=30"`
}

func (r *CreateRequest) Normalize() {
	r.Metode = domain.PaymentMethod(strings.ToLower(strings.TrimSpace(string(r.Metode))))
	r.Gateway = strings.ToLower(strings.TrimSpace(r.Gateway))
}

func (r CreateRequest) Validate() error {
	return httpx.Validate(r)
}
