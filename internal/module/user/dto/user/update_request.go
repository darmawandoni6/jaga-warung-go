package user

import (
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"
	"strings"
)

type UpdateRequest struct {
	Name         *string `json:"name" validate:"omitempty,max=100"`
	StoreName    *string `json:"store_name" validate:"omitempty,max=100"`
	StoreAddress *string `json:"store_address"`
	StorePhone   *string `json:"store_phone" validate:"omitempty,max=15"`
	StoreLogo    *string `json:"store_logo"`
	OldPassword  *string `json:"old_password" validate:"omitempty,max=72"`
	NewPassword  *string `json:"new_password" validate:"omitempty,max=72"`
}

func trimPtr(p *string) *string {
	if p == nil {
		return nil
	}
	s := strings.TrimSpace(*p)
	return &s
}

func (r *UpdateRequest) Normalize() {
	r.Name = trimPtr(r.Name)
	r.StoreName = trimPtr(r.StoreName)
	r.StoreAddress = trimPtr(r.StoreAddress)
	r.StorePhone = trimPtr(r.StorePhone)
	r.StoreLogo = trimPtr(r.StoreLogo)
	r.OldPassword = trimPtr(r.OldPassword)
	r.NewPassword = trimPtr(r.NewPassword)
}

func (r UpdateRequest) Validate() error {
	if err := httpx.Validate(r); err != nil {
		return err
	}

	hasOld := r.OldPassword != nil && *r.OldPassword != ""
	hasNew := r.NewPassword != nil && *r.NewPassword != ""
	if hasNew && !hasOld {
		return apperr.New(apperr.CodeInvalidInput, "password lama wajib diisi")
	}
	if hasOld && !hasNew {
		return apperr.New(apperr.CodeInvalidInput, "password baru wajib diisi")
	}
	return nil
}
