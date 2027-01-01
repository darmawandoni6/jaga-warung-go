package payment

import (
	"jaga-warung-go/internal/module/order/domain"
	orderDTO "jaga-warung-go/internal/module/order/dto/order"
	"time"

	"github.com/google/uuid"
)

type Response struct {
	ID                   uuid.UUID            `json:"id"`
	OrderID              uuid.UUID            `json:"order_id"`
	Metode               domain.PaymentMethod `json:"metode"`
	Status               domain.PaymentStatus `json:"status"`
	Jumlah               float64              `json:"jumlah"`
	Reason               *string              `json:"reason"`
	GatewayProvider      *string              `json:"gateway_provider"`
	GatewayTransactionID *string              `json:"gateway_transaction_id"`
	GatewayStatus        *string              `json:"gateway_status"`
	QRString             *string              `json:"qr_string"`
	QRImageURL           *string              `json:"qr_image_url"`
	ExpiresAt            *time.Time           `json:"expires_at"`
	PaidAt               *time.Time           `json:"paid_at"`
	CreatedAt            time.Time            `json:"created_at"`
	UpdatedAt            time.Time            `json:"updated_at"`
}

type ActionResponse struct {
	Payment Response          `json:"payment"`
	Order   orderDTO.Response `json:"order"`
}

type ListResponse struct {
	List  []Response `json:"list"`
	Total int        `json:"total"`
}

type PagedListResponse struct {
	List      []Response `json:"list"`
	Total     int64      `json:"total"`
	Page      int        `json:"page"`
	PerPage   int        `json:"per_page"`
	TotalPage int        `json:"total_page"`
}

func ToListResponse(payments []domain.Payment) ListResponse {
	list := make([]Response, len(payments))
	for i := range payments {
		list[i] = ToResponse(&payments[i])
	}
	return ListResponse{
		List:  list,
		Total: len(list),
	}
}

func ToPagedListResponse(payments []domain.Payment, total int64, page, perPage int) PagedListResponse {
	list := make([]Response, len(payments))
	for i := range payments {
		list[i] = ToResponse(&payments[i])
	}
	totalPage := int(total / int64(perPage))
	if total%int64(perPage) != 0 {
		totalPage++
	}
	return PagedListResponse{
		List:      list,
		Total:     total,
		Page:      page,
		PerPage:   perPage,
		TotalPage: totalPage,
	}
}

func ToResponse(payment *domain.Payment) Response {
	return Response{
		ID:                   payment.ID,
		OrderID:              payment.OrderID,
		Metode:               payment.Metode,
		Status:               payment.Status,
		Jumlah:               payment.Jumlah,
		Reason:               payment.Reason,
		GatewayProvider:      payment.GatewayProvider,
		GatewayTransactionID: payment.GatewayTransactionID,
		GatewayStatus:        payment.GatewayStatus,
		QRString:             payment.QRString,
		QRImageURL:           payment.QRImageURL,
		ExpiresAt:            payment.ExpiresAt,
		PaidAt:               payment.PaidAt,
		CreatedAt:            payment.CreatedAt,
		UpdatedAt:            payment.UpdatedAt,
	}
}

func ToActionResponse(payment *domain.Payment, order *domain.Order) ActionResponse {
	return ActionResponse{
		Payment: ToResponse(payment),
		Order:   orderDTO.ToResponse(order),
	}
}
