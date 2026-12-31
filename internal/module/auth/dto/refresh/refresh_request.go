package refresh

import (
	"jaga-warung-go/internal/shared/httpx"
	"strings"
)

type RefreshRequest struct {
	RefreshToken string `json:"refresh_token" validate:"required"`
}

func (r *RefreshRequest) Normalize() {
	r.RefreshToken = strings.TrimSpace(r.RefreshToken)
}

func (r RefreshRequest) Validate() error {
	return httpx.Validate(r)
}
