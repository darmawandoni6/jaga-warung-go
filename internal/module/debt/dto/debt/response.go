package debt

import (
	"jaga-warung-go/internal/module/debt/domain"
	"time"

	"github.com/google/uuid"
)

type PaymentResponse struct {
	ID                   uuid.UUID                `json:"id"`
	DebtID               uuid.UUID                `json:"debt_id"`
	Amount               float64                  `json:"amount"`
	Metode               domain.DebtPaymentMethod `json:"metode"`
	Status               domain.DebtPaymentStatus `json:"status"`
	Reason               *string                  `json:"reason"`
	GatewayProvider      *string                  `json:"gateway_provider"`
	GatewayTransactionID *string                  `json:"gateway_transaction_id"`
	GatewayStatus        *string                  `json:"gateway_status"`
	QRString             *string                  `json:"qr_string"`
	QRImageURL           *string                  `json:"qr_image_url"`
	ExpiresAt            *time.Time               `json:"expires_at"`
	PaidAt               *time.Time               `json:"paid_at"`
	CreatedAt            time.Time                `json:"created_at"`
	UpdatedAt            time.Time                `json:"updated_at"`
}

type Response struct {
	ID              uuid.UUID         `json:"id"`
	CustomerName    string            `json:"customer_name"`
	CustomerPhone   string            `json:"customer_phone"`
	Amount          float64           `json:"amount"`
	RemainingAmount float64           `json:"remaining_amount"`
	DueDate         string            `json:"due_date"`
	Reason          *string           `json:"reason"`
	Status          domain.DebtStatus `json:"status"`
	IsOverdue       bool              `json:"is_overdue"`
	PaidAt          *time.Time        `json:"paid_at"`
	Payments        []PaymentResponse `json:"payments"`
	CreatedAt       time.Time         `json:"created_at"`
	UpdatedAt       time.Time         `json:"updated_at"`
}

type ListResponse struct {
	List      []Response `json:"list"`
	Total     int64      `json:"total"`
	Page      int        `json:"page"`
	PerPage   int        `json:"per_page"`
	TotalPage int        `json:"total_page"`
}

type ActionResponse struct {
	Payment PaymentResponse `json:"payment"`
	Debt    Response        `json:"debt"`
}

func ToPaymentResponse(payment *domain.DebtPayment) PaymentResponse {
	return PaymentResponse{
		ID:                   payment.ID,
		DebtID:               payment.DebtID,
		Amount:               payment.Amount,
		Metode:               payment.Metode,
		Status:               payment.Status,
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

func toResponse(debt *domain.Debt, now time.Time) Response {
	payments := make([]PaymentResponse, len(debt.Payments))
	for i := range debt.Payments {
		payments[i] = ToPaymentResponse(&debt.Payments[i])
	}

	return Response{
		ID:              debt.ID,
		CustomerName:    debt.CustomerName,
		CustomerPhone:   debt.CustomerPhone,
		Amount:          debt.Amount,
		RemainingAmount: debt.RemainingAmount,
		DueDate:         debt.DueDate.Format("2006-01-02"),
		Reason:          debt.Reason,
		Status:          debt.Status,
		IsOverdue:       debt.IsOverdue(now),
		PaidAt:          debt.PaidAt,
		Payments:        payments,
		CreatedAt:       debt.CreatedAt,
		UpdatedAt:       debt.UpdatedAt,
	}
}

func ToResponse(debt *domain.Debt) Response {
	return toResponse(debt, time.Now())
}

func ToActionResponse(payment *domain.DebtPayment, debt *domain.Debt) ActionResponse {
	return ActionResponse{
		Payment: ToPaymentResponse(payment),
		Debt:    ToResponse(debt),
	}
}

func ToListResponse(debts []domain.Debt, total int64, page, perPage int) ListResponse {
	now := time.Now()
	list := make([]Response, len(debts))
	for i := range debts {
		list[i] = toResponse(&debts[i], now)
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
