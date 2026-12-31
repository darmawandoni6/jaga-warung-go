package repository

import (
	"context"
	"errors"
	"jaga-warung-go/internal/module/debt/domain"
	"jaga-warung-go/internal/shared/database"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

var _ domain.DebtRepository = (*debtRepository)(nil)

type debtRepository struct {
	db *gorm.DB
}

func NewDebtRepository(db *gorm.DB) domain.DebtRepository {
	return &debtRepository{db: db}
}

func (r *debtRepository) Create(ctx context.Context, debt *domain.Debt) error {
	model := &domain.DebtModel{}
	model.FromDomain(debt)

	if err := database.FromContext(ctx, r.db).Create(model).Error; err != nil {
		return err
	}
	model.ToDomain(debt)

	return nil
}

func (r *debtRepository) FindByID(ctx context.Context, id uuid.UUID) (*domain.Debt, error) {
	var model domain.DebtModel
	if err := database.FromContext(ctx, r.db).First(&model, "id = ?", id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, domain.ErrDebtNotFound
		}
		return nil, err
	}

	debt := &domain.Debt{}
	model.ToDomain(debt)
	return debt, nil
}

func (r *debtRepository) FindByIDForUpdate(ctx context.Context, id uuid.UUID) (*domain.Debt, error) {
	var model domain.DebtModel
	if err := database.FromContext(ctx, r.db).
		Clauses(clause.Locking{Strength: "UPDATE"}).
		First(&model, "id = ?", id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, domain.ErrDebtNotFound
		}
		return nil, err
	}

	debt := &domain.Debt{}
	model.ToDomain(debt)
	return debt, nil
}

func (r *debtRepository) FindAll(ctx context.Context, filter domain.DebtFilter) ([]domain.Debt, int64, error) {
	query := database.FromContext(ctx, r.db).
		Model(&domain.DebtModel{}).
		Where("user_phone = ?", filter.UserPhone)

	if filter.Status != nil {
		query = query.Where("status = ?", *filter.Status)
	}
	if filter.Search != "" {
		pattern := "%" + likeEscaper.Replace(filter.Search) + "%"
		query = query.Where("(customer_name ILIKE ? OR customer_phone ILIKE ?)", pattern, pattern)
	}

	var total int64
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	var models []domain.DebtModel
	if err := query.
		Order("created_at DESC").
		Offset((filter.Page - 1) * filter.PerPage).
		Limit(filter.PerPage).
		Find(&models).Error; err != nil {
		return nil, 0, err
	}

	debts := make([]domain.Debt, len(models))
	for i := range models {
		models[i].ToDomain(&debts[i])
	}

	return debts, total, nil
}

func (r *debtRepository) UpdatePaymentState(ctx context.Context, id uuid.UUID, remaining float64, status domain.DebtStatus, paidAt *time.Time) error {
	res := database.FromContext(ctx, r.db).
		Model(&domain.DebtModel{}).
		Where("id = ?", id).
		Updates(map[string]any{
			"remaining_amount": remaining,
			"status":           status,
			"paid_at":          paidAt,
		})
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return domain.ErrDebtNotFound
	}

	return nil
}
