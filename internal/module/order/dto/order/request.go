package order

import (
	"jaga-warung-go/internal/module/order/domain"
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
	DiscountType  *string       `json:"discount_type" validate:"omitempty,oneof=nominal percent"`
	DiscountValue *float64      `json:"discount_value" validate:"omitempty,gte=0"`
	Items         []ItemRequest `json:"items" validate:"required,min=1,dive"`
}

func (r *CreateRequest) Normalize() {
	r.CustomerName = normalizeOptional(r.CustomerName)
	r.CustomerPhone = normalizeOptional(r.CustomerPhone)
	r.DiscountType = normalizeOptionalLower(r.DiscountType)
}

func (r CreateRequest) Validate() error {
	if err := httpx.Validate(r); err != nil {
		return err
	}
	return validateDiscount(r.DiscountType, r.DiscountValue)
}

type UpdateRequest struct {
	CustomerName  *string       `json:"customer_name" validate:"omitempty,max=200"`
	CustomerPhone *string       `json:"customer_phone" validate:"omitempty,max=20"`
	DiscountType  *string       `json:"discount_type" validate:"omitempty,oneof=nominal percent"`
	DiscountValue *float64      `json:"discount_value" validate:"omitempty,gte=0"`
	Items         []ItemRequest `json:"items" validate:"required,min=1,dive"`
}

func (r *UpdateRequest) Normalize() {
	r.CustomerName = normalizeOptional(r.CustomerName)
	r.CustomerPhone = normalizeOptional(r.CustomerPhone)
	r.DiscountType = normalizeOptionalLower(r.DiscountType)
}

func (r UpdateRequest) Validate() error {
	if err := httpx.Validate(r); err != nil {
		return err
	}
	return validateDiscount(r.DiscountType, r.DiscountValue)
}

func validateDiscount(discountType *string, discountValue *float64) error {
	if discountType != nil && *discountType == string(domain.DiscountTypePercent) && discountValue != nil && *discountValue > 100 {
		return domain.ErrOrderDiscountPercent
	}
	return nil
}

func normalizeOptionalLower(value *string) *string {
	v := normalizeOptional(value)
	if v == nil {
		return nil
	}
	lower := strings.ToLower(*v)
	return &lower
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
