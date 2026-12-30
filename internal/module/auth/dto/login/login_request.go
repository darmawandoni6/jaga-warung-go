package login

import (
	"jaga-warung-go/internal/shared/httpx"
	"strings"
)

type LoginRequest struct {
	Phone    string `json:"phone" validate:"required,numeric,min=9,max=15"`
	Password string `json:"password" validate:"required"`
}

func (r *LoginRequest) Normalize() {
	r.Phone = strings.TrimSpace(r.Phone)
	r.Password = strings.TrimSpace(r.Password)
}

func (r *LoginRequest) Validate() error {
	return httpx.Validate(r)
}
