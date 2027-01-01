package domain

import (
	"context"
	"jaga-warung-go/internal/shared/apperr"
	"math"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type OrderStatus string

const (
	OrderStatusDraft          OrderStatus = "draft"
	OrderStatusPendingPayment OrderStatus = "pending_payment"
	OrderStatusPaid           OrderStatus = "paid"
)

type DiscountType string

const (
	DiscountTypeNominal DiscountType = "nominal"
	DiscountTypePercent DiscountType = "percent"
)

func (d DiscountType) IsValid() bool {
	return d == DiscountTypeNominal || d == DiscountTypePercent
}

type OrderModel struct {
	ID            uuid.UUID    `gorm:"type:uuid;primaryKey"`
	UserPhone     string       `gorm:"type:varchar(20);not null;index"`
	CustomerName  *string      `gorm:"type:varchar(200)"`
	CustomerPhone *string      `gorm:"type:varchar(20)"`
	Status        OrderStatus  `gorm:"type:varchar(20);not null;default:draft"`
	Total         float64      `gorm:"not null;default:0"`
	DiscountType  DiscountType `gorm:"type:varchar(10);not null;default:nominal"`
	DiscountValue float64      `gorm:"not null;default:0"`
	PaidAt        *time.Time
	CreatedAt     time.Time
	UpdatedAt     time.Time
}

func (OrderModel) TableName() string {
	return "orders"
}

func (m *OrderModel) BeforeCreate(*gorm.DB) error {
	if m.ID == uuid.Nil {
		id, err := uuid.NewV7()
		if err != nil {
			return err
		}
		m.ID = id
	}
	return nil
}

type OrderItemModel struct {
	ID          uuid.UUID `gorm:"type:uuid;primaryKey"`
	OrderID     uuid.UUID `gorm:"type:uuid;not null;index"`
	ProductID   uuid.UUID `gorm:"type:uuid;not null;index"`
	ProductName string    `gorm:"size:200;not null"`
	Jumlah      int       `gorm:"not null"`
	HargaSatuan float64   `gorm:"not null"`
	HargaModal  float64   `gorm:"not null;default:0"`
	Subtotal    float64   `gorm:"not null"`
	CreatedAt   time.Time
	UpdatedAt   time.Time
}

func (OrderItemModel) TableName() string {
	return "order_items"
}

func (m *OrderItemModel) BeforeCreate(*gorm.DB) error {
	if m.ID == uuid.Nil {
		id, err := uuid.NewV7()
		if err != nil {
			return err
		}
		m.ID = id
	}
	return nil
}

type Order struct {
	ID            uuid.UUID
	UserPhone     string
	CustomerName  *string
	CustomerPhone *string
	Status        OrderStatus
	Total         float64
	DiscountType  DiscountType
	DiscountValue float64
	PaidAt        *time.Time
	Items         []OrderItem
	CreatedAt     time.Time
	UpdatedAt     time.Time
}

type OrderItem struct {
	ID          uuid.UUID
	OrderID     uuid.UUID
	ProductID   uuid.UUID
	ProductName string
	Jumlah      int
	HargaSatuan float64
	HargaModal  float64
	Subtotal    float64
	CreatedAt   time.Time
	UpdatedAt   time.Time
}

type OrderFilter struct {
	Status  *OrderStatus
	Search  string
	Page    int
	PerPage int
}

var (
	ErrOrderNotFound          = apperr.New(apperr.CodeNotFound, "order tidak ditemukan")
	ErrOrderNotDraft          = apperr.New(apperr.CodeInvalidInput, "order tidak dalam status draft")
	ErrOrderItemsEmpty        = apperr.New(apperr.CodeInvalidInput, "order harus memiliki minimal satu item")
	ErrOrderNotPendingPay     = apperr.New(apperr.CodeInvalidInput, "order tidak menunggu pembayaran")
	ErrDuplicateOrderItem     = apperr.New(apperr.CodeInvalidInput, "produk duplikat dalam order")
	ErrOrderProductInactive   = apperr.New(apperr.CodeInvalidInput, "product tidak aktif")
	ErrOrderInsufficientStock = apperr.New(apperr.CodeInvalidInput, "stok produk tidak mencukupi")
	ErrOrderInvalidProduct    = apperr.New(apperr.CodeInvalidInput, "product_id wajib diisi")
	ErrOrderInvalidQuantity   = apperr.New(apperr.CodeInvalidInput, "jumlah wajib diisi > 0")
	ErrOrderInvalidTotal      = apperr.New(apperr.CodeInvalidInput, "total order harus lebih besar dari 0")
	ErrOrderInvalidDiscount   = apperr.New(apperr.CodeInvalidInput, "tipe diskon tidak valid")
	ErrOrderDiscountPercent   = apperr.New(apperr.CodeInvalidInput, "diskon persen maksimal 100")
	ErrOrderDiscountExceeds   = apperr.New(apperr.CodeInvalidInput, "diskon melebihi subtotal order")
	ErrPaymentInvalidMethod   = apperr.New(apperr.CodeInvalidInput, "metode pembayaran tidak valid")
)

const (
	RemovedReasonInsufficientStock = "insufficient_stock"
	RemovedReasonProductInactive   = "product_inactive"
	RemovedReasonProductNotFound   = "product_not_found"
)

type RemovedOrderItem struct {
	ProductID    uuid.UUID
	Name         string
	Jumlah       int
	StokTersedia int
	Alasan       string
}

type OrderRepository interface {
	Create(ctx context.Context, order *Order) error
	FindByID(ctx context.Context, id uuid.UUID) (*Order, error)
	FindByIDForUpdate(ctx context.Context, id uuid.UUID) (*Order, error)
	FindAll(ctx context.Context, filter OrderFilter) ([]Order, int64, error)
	ReplaceItemsAndTotal(ctx context.Context, order *Order) error
	RemoveItemsAndTotal(ctx context.Context, orderID uuid.UUID, itemIDs []uuid.UUID, total float64) error
	UpdateStatus(ctx context.Context, id uuid.UUID, status OrderStatus, paidAt *time.Time) error
}

func (o *Order) IsDraft() bool {
	return o.Status == OrderStatusDraft
}

func (o *Order) Subtotal() float64 {
	var subtotal float64
	for i := range o.Items {
		subtotal += o.Items[i].HargaSatuan * float64(o.Items[i].Jumlah)
	}
	return subtotal
}

func (o *Order) ValidateDiscount() error {
	if !o.DiscountType.IsValid() {
		return ErrOrderInvalidDiscount
	}
	if o.DiscountValue < 0 {
		return ErrOrderInvalidDiscount
	}
	switch o.DiscountType {
	case DiscountTypePercent:
		if o.DiscountValue > 100 {
			return ErrOrderDiscountPercent
		}
	case DiscountTypeNominal:
		if o.DiscountValue > o.Subtotal() {
			return ErrOrderDiscountExceeds
		}
	}
	if o.Subtotal()-o.DiscountAmount() <= 0 {
		return ErrOrderInvalidTotal
	}
	return nil
}

func (o *Order) DiscountAmount() float64 {
	subtotal := o.Subtotal()
	if o.DiscountValue <= 0 || subtotal <= 0 {
		return 0
	}
	var amount float64
	if o.DiscountType == DiscountTypePercent {
		amount = subtotal * o.DiscountValue / 100
	} else {
		amount = o.DiscountValue
	}
	if amount > subtotal {
		amount = subtotal
	}
	return math.Round(amount*100) / 100
}

func (o *Order) RecalculateTotal() {
	var subtotal float64
	for i := range o.Items {
		o.Items[i].OrderID = o.ID
		o.Items[i].Subtotal = o.Items[i].HargaSatuan * float64(o.Items[i].Jumlah)
		subtotal += o.Items[i].Subtotal
	}
	total := subtotal - o.DiscountAmount()
	if total < 0 {
		total = 0
	}
	o.Total = math.Round(total*100) / 100
}

func (m *OrderModel) FromDomain(order *Order) {
	m.ID = order.ID
	m.UserPhone = order.UserPhone
	m.CustomerName = order.CustomerName
	m.CustomerPhone = order.CustomerPhone
	m.Status = order.Status
	m.Total = order.Total
	m.DiscountType = order.DiscountType
	m.DiscountValue = order.DiscountValue
	m.PaidAt = order.PaidAt
	m.CreatedAt = order.CreatedAt
	m.UpdatedAt = order.UpdatedAt
}

func (m *OrderModel) ToDomain(order *Order) {
	order.ID = m.ID
	order.UserPhone = m.UserPhone
	order.CustomerName = m.CustomerName
	order.CustomerPhone = m.CustomerPhone
	order.Status = m.Status
	order.Total = m.Total
	order.DiscountType = m.DiscountType
	order.DiscountValue = m.DiscountValue
	order.PaidAt = m.PaidAt
	order.CreatedAt = m.CreatedAt
	order.UpdatedAt = m.UpdatedAt
}

func (m *OrderItemModel) FromDomain(item *OrderItem, orderID uuid.UUID) {
	m.ID = item.ID
	m.OrderID = orderID
	m.ProductID = item.ProductID
	m.ProductName = item.ProductName
	m.Jumlah = item.Jumlah
	m.HargaSatuan = item.HargaSatuan
	m.HargaModal = item.HargaModal
	m.Subtotal = item.Subtotal
	m.CreatedAt = item.CreatedAt
	m.UpdatedAt = item.UpdatedAt
}

func (m *OrderItemModel) ToDomain(item *OrderItem) {
	item.ID = m.ID
	item.OrderID = m.OrderID
	item.ProductID = m.ProductID
	item.ProductName = m.ProductName
	item.Jumlah = m.Jumlah
	item.HargaSatuan = m.HargaSatuan
	item.HargaModal = m.HargaModal
	item.Subtotal = m.Subtotal
	item.CreatedAt = m.CreatedAt
	item.UpdatedAt = m.UpdatedAt
}
