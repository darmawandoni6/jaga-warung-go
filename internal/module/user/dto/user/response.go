package user

import (
	"jaga-warung-go/internal/module/auth/dto/login"
	"jaga-warung-go/internal/module/user/domain"
	"time"
)

type Response struct {
	Phone        string    `json:"phone"`
	Name         string    `json:"name"`
	StoreName    string    `json:"store_name"`
	StoreAddress string    `json:"store_address"`
	StorePhone   string    `json:"store_phone"`
	StoreLogo    string    `json:"store_logo"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type UpdateResponse struct {
	User  Response             `json:"user"`
	Token *login.LoginResponse `json:"token,omitempty"`
}

func ToResponse(user *domain.UserModel) Response {
	return Response{
		Phone:        user.Phone,
		Name:         user.Name,
		StoreName:    user.StoreName,
		StoreAddress: user.StoreAddress,
		StorePhone:   user.StorePhone,
		StoreLogo:    user.StoreLogo,
		CreatedAt:    user.CreatedAt,
		UpdatedAt:    user.UpdatedAt,
	}
}
