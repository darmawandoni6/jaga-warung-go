package repository

import (
	"context"
	"errors"
	"jaga-warung-go/internal/module/order/domain"
	"jaga-warung-go/internal/shared/database"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

var _ domain.PaymentRepository = (*paymentRepository)(nil)

type paymentRepository struct {
	db *gorm.DB
}

func NewPaymentRepository(db *gorm.DB) domain.PaymentRepository {
	return &paymentRepository{db: db}
}

func (r *paymentRepository) Create(ctx context.Context, payment *domain.Payment) error {
	model := &domain.PaymentModel{}
	model.FromDomain(payment)

	if err := database.FromContext(ctx, r.db).Create(model).Error; err != nil {
		if errors.Is(err, gorm.ErrDuplicatedKey) {
			return domain.ErrPaymentPendingExists
		}
		return err
	}
	model.ToDomain(payment)

	return nil
}

func (r *paymentRepository) FindByID(ctx context.Context, id uuid.UUID) (*domain.Payment, error) {
	var model domain.PaymentModel
	if err := database.FromContext(ctx, r.db).First(&model, "id = ?", id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, domain.ErrPaymentNotFound
		}
		return nil, err
	}

	payment := &domain.Payment{}
	model.ToDomain(payment)
	return payment, nil
}

func (r *paymentRepository) FindByIDForUpdate(ctx context.Context, id uuid.UUID) (*domain.Payment, error) {
	var model domain.PaymentModel
	if err := database.FromContext(ctx, r.db).
		Clauses(clause.Locking{Strength: "UPDATE"}).
		First(&model, "id = ?", id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, domain.ErrPaymentNotFound
		}
		return nil, err
	}

	payment := &domain.Payment{}
	model.ToDomain(payment)
	return payment, nil
}

func (r *paymentRepository) FindByOrderID(ctx context.Context, orderID uuid.UUID) ([]domain.Payment, error) {
	var models []domain.PaymentModel
	if err := database.FromContext(ctx, r.db).
		Where("order_id = ?", orderID).
		Order("created_at DESC").
		Find(&models).Error; err != nil {
		return nil, err
	}

	payments := make([]domain.Payment, len(models))
	for i := range models {
		models[i].ToDomain(&payments[i])
	}
	return payments, nil
}

func (r *paymentRepository) FindAll(ctx context.Context, filter domain.PaymentFilter) ([]domain.Payment, int64, error) {
	query := database.FromContext(ctx, r.db).
		Model(&domain.PaymentModel{}).
		Joins("JOIN orders ON orders.id = payments.order_id").
		Where("orders.user_phone = ?", filter.UserPhone)

	if filter.Status != nil {
		query = query.Where("payments.status = ?", *filter.Status)
	}
	if filter.Metode != nil {
		query = query.Where("payments.metode = ?", *filter.Metode)
	}
	if filter.OrderID != nil {
		query = query.Where("payments.order_id = ?", *filter.OrderID)
	}

	var total int64
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	var models []domain.PaymentModel
	if err := query.
		Select("payments.*").
		Order("payments.created_at DESC").
		Offset((filter.Page - 1) * filter.PerPage).
		Limit(filter.PerPage).
		Find(&models).Error; err != nil {
		return nil, 0, err
	}

	payments := make([]domain.Payment, len(models))
	for i := range models {
		models[i].ToDomain(&payments[i])
	}
	return payments, total, nil
}

func (r *paymentRepository) UpdateStatus(ctx context.Context, id uuid.UUID, status domain.PaymentStatus, paidAt *time.Time, reason *string) error {
	res := database.FromContext(ctx, r.db).
		Model(&domain.PaymentModel{}).
		Where("id = ?", id).
		Updates(map[string]any{
			"status":  status,
			"paid_at": paidAt,
			"reason":  reason,
		})
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return domain.ErrPaymentNotFound
	}

	return nil
}

func (r *paymentRepository) UpdateGatewayCharge(ctx context.Context, id uuid.UUID, charge domain.PaymentGatewayCharge) error {
	res := database.FromContext(ctx, r.db).
		Model(&domain.PaymentModel{}).
		Where("id = ? AND status = ?", id, domain.PaymentStatusPending).
		Updates(map[string]any{
			"gateway_transaction_id": nullableString(charge.TransactionID),
			"gateway_status":         nullableString(charge.Status),
			"qr_string":              nullableString(charge.QRString),
			"qr_image_url":           nullableString(charge.QRImageURL),
			"expires_at":             charge.ExpiresAt,
		})
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return domain.ErrPaymentNotPending
	}
	return nil
}

func (r *paymentRepository) UpdateGatewayStatus(ctx context.Context, id uuid.UUID, gatewayStatus string) error {
	res := database.FromContext(ctx, r.db).
		Model(&domain.PaymentModel{}).
		Where("id = ?", id).
		Update("gateway_status", nullableString(gatewayStatus))
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return domain.ErrPaymentNotFound
	}
	return nil
}

func nullableString(value string) *string {
	if value == "" {
		return nil
	}
	return &value
}
