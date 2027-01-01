package order

import (
	"jaga-warung-go/internal/module/order/domain"
	"time"

	"github.com/google/uuid"
)

type ItemResponse struct {
	ID          uuid.UUID `json:"id"`
	ProductID   uuid.UUID `json:"product_id"`
	ProductName string    `json:"product_name"`
	Jumlah      int       `json:"jumlah"`
	HargaSatuan float64   `json:"harga_satuan"`
	Subtotal    float64   `json:"subtotal"`
}

type Response struct {
	ID             uuid.UUID           `json:"id"`
	UserPhone      string              `json:"user_phone"`
	CustomerName   *string             `json:"customer_name"`
	CustomerPhone  *string             `json:"customer_phone"`
	Status         domain.OrderStatus  `json:"status"`
	DiscountType   domain.DiscountType `json:"discount_type"`
	DiscountValue  float64             `json:"discount_value"`
	DiscountAmount float64             `json:"discount_amount"`
	Total          float64             `json:"total"`
	PaidAt         *time.Time          `json:"paid_at"`
	Items          []ItemResponse      `json:"items"`
	CreatedAt      time.Time           `json:"created_at"`
	UpdatedAt      time.Time           `json:"updated_at"`
}

type ListResponse struct {
	List      []Response `json:"list"`
	Total     int64      `json:"total"`
	Page      int        `json:"page"`
	PerPage   int        `json:"per_page"`
	TotalPage int        `json:"total_page"`
}

type RemovedItemResponse struct {
	ProductID    uuid.UUID `json:"product_id"`
	Name         string    `json:"name"`
	Jumlah       int       `json:"jumlah"`
	StokTersedia int       `json:"stok_tersedia"`
	Alasan       string    `json:"alasan"`
}

type ValidateResponse struct {
	Order   Response              `json:"order"`
	Removed []RemovedItemResponse `json:"removed"`
}

func ToValidateResponse(order *domain.Order, removed []domain.RemovedOrderItem) ValidateResponse {
	removedResp := make([]RemovedItemResponse, len(removed))
	for i, item := range removed {
		removedResp[i] = RemovedItemResponse{
			ProductID:    item.ProductID,
			Name:         item.Name,
			Jumlah:       item.Jumlah,
			StokTersedia: item.StokTersedia,
			Alasan:       item.Alasan,
		}
	}

	return ValidateResponse{
		Order:   ToResponse(order),
		Removed: removedResp,
	}
}

func ToResponse(order *domain.Order) Response {
	items := make([]ItemResponse, len(order.Items))
	for i, item := range order.Items {
		items[i] = ItemResponse{
			ID:          item.ID,
			ProductID:   item.ProductID,
			ProductName: item.ProductName,
			Jumlah:      item.Jumlah,
			HargaSatuan: item.HargaSatuan,
			Subtotal:    item.Subtotal,
		}
	}

	discountType := order.DiscountType
	if discountType == "" {
		discountType = domain.DiscountTypeNominal
	}
	return Response{
		ID:             order.ID,
		UserPhone:      order.UserPhone,
		CustomerName:   order.CustomerName,
		CustomerPhone:  order.CustomerPhone,
		Status:         order.Status,
		DiscountType:   discountType,
		DiscountValue:  order.DiscountValue,
		DiscountAmount: order.DiscountAmount(),
		Total:          order.Total,
		PaidAt:         order.PaidAt,
		Items:          items,
		CreatedAt:      order.CreatedAt,
		UpdatedAt:      order.UpdatedAt,
	}
}

func ToListResponse(orders []domain.Order, total int64, page, perPage int) ListResponse {
	list := make([]Response, len(orders))
	for i := range orders {
		list[i] = ToResponse(&orders[i])
	}

	totalPage := int(total / int64(perPage))
	if total%int64(perPage) != 0 {
		totalPage++
	}

	return ListResponse{
		List:      list,
		Total:     total,
		Page:      page,
		PerPage:   perPage,
		TotalPage: totalPage,
	}
}
