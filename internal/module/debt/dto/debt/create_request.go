package debt

import (
	"jaga-warung-go/internal/shared/httpx"
	"strings"
)

type CreateRequest struct {
	CustomerName  string  `json:"customer_name" validate:"required,max=200"`
	CustomerPhone string  `json:"customer_phone" validate:"required,max=20"`
	Amount        float64 `json:"amount" validate:"required,gt=0"`
	DueDate       string  `json:"due_date" validate:"required,datetime=2006-01-02"`
	Reason        *string `json:"reason" validate:"omitempty,max=255"`
}

func (r *CreateRequest) Normalize() {
	r.CustomerName = strings.TrimSpace(r.CustomerName)
	r.CustomerPhone = strings.TrimSpace(r.CustomerPhone)
	r.DueDate = strings.TrimSpace(r.DueDate)
	if r.Reason != nil {
		reason := strings.TrimSpace(*r.Reason)
		if reason == "" {
			r.Reason = nil
		} else {
			r.Reason = &reason
		}
	}
}

func (r CreateRequest) Validate() error {
	return httpx.Validate(r)
}
