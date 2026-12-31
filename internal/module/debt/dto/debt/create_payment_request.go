package debt

import (
	"jaga-warung-go/internal/module/debt/domain"
	"jaga-warung-go/internal/shared/httpx"
	"strings"
)

type CreatePaymentRequest struct {
	Amount float64                  `json:"amount" validate:"required,gt=0"`
	Metode domain.DebtPaymentMethod `json:"metode" validate:"required,oneof=cash qris"`
}

func (r *CreatePaymentRequest) Normalize() {
	r.Metode = domain.DebtPaymentMethod(strings.ToLower(strings.TrimSpace(string(r.Metode))))
}

func (r CreatePaymentRequest) Validate() error {
	return httpx.Validate(r)
}
