package repository

import (
	"context"
	"errors"
	"jaga-warung-go/internal/module/debt/domain"
	"jaga-warung-go/internal/shared/database"
	"strings"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

var _ domain.DebtPaymentRepository = (*debtPaymentRepository)(nil)

var likeEscaper = strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`)

type debtPaymentRepository struct {
	db *gorm.DB
}

func NewDebtPaymentRepository(db *gorm.DB) domain.DebtPaymentRepository {
	return &debtPaymentRepository{db: db}
}

func (r *debtPaymentRepository) Create(ctx context.Context, payment *domain.DebtPayment) error {
	model := &domain.DebtPaymentModel{}
	model.FromDomain(payment)

	if err := database.FromContext(ctx, r.db).Create(model).Error; err != nil {
		if errors.Is(err, gorm.ErrDuplicatedKey) {
			return domain.ErrDebtPaymentPendingExists
		}
		return err
	}
	model.ToDomain(payment)

	return nil
}

func (r *debtPaymentRepository) FindByID(ctx context.Context, id uuid.UUID) (*domain.DebtPayment, error) {
	var model domain.DebtPaymentModel
	if err := database.FromContext(ctx, r.db).First(&model, "id = ?", id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, domain.ErrDebtPaymentNotFound
		}
		return nil, err
	}

	payment := &domain.DebtPayment{}
	model.ToDomain(payment)
	return payment, nil
}

func (r *debtPaymentRepository) FindByIDForUpdate(ctx context.Context, id uuid.UUID) (*domain.DebtPayment, error) {
	var model domain.DebtPaymentModel
	if err := database.FromContext(ctx, r.db).
		Clauses(clause.Locking{Strength: "UPDATE"}).
		First(&model, "id = ?", id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, domain.ErrDebtPaymentNotFound
		}
		return nil, err
	}

	payment := &domain.DebtPayment{}
	model.ToDomain(payment)
	return payment, nil
}

func (r *debtPaymentRepository) FindByDebtID(ctx context.Context, debtID uuid.UUID) ([]domain.DebtPayment, error) {
	var models []domain.DebtPaymentModel
	if err := database.FromContext(ctx, r.db).
		Where("debt_id = ?", debtID).
		Order("created_at DESC").
		Find(&models).Error; err != nil {
		return nil, err
	}

	payments := make([]domain.DebtPayment, len(models))
	for i := range models {
		models[i].ToDomain(&payments[i])
	}
	return payments, nil
}

func (r *debtPaymentRepository) UpdateStatus(ctx context.Context, id uuid.UUID, status domain.DebtPaymentStatus, paidAt *time.Time, reason *string) error {
	res := database.FromContext(ctx, r.db).
		Model(&domain.DebtPaymentModel{}).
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
		return domain.ErrDebtPaymentNotFound
	}

	return nil
}

func (r *debtPaymentRepository) UpdateGatewayCharge(ctx context.Context, id uuid.UUID, charge domain.DebtPaymentGatewayCharge) error {
	res := database.FromContext(ctx, r.db).
		Model(&domain.DebtPaymentModel{}).
		Where("id = ? AND status = ?", id, domain.DebtPaymentStatusPending).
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
		return domain.ErrDebtPaymentNotPending
	}
	return nil
}

func (r *debtPaymentRepository) UpdateGatewayStatus(ctx context.Context, id uuid.UUID, gatewayStatus string) error {
	res := database.FromContext(ctx, r.db).
		Model(&domain.DebtPaymentModel{}).
		Where("id = ?", id).
		Update("gateway_status", nullableString(gatewayStatus))
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return domain.ErrDebtPaymentNotFound
	}
	return nil
}

func nullableString(value string) *string {
	if value == "" {
		return nil
	}
	return &value
}
