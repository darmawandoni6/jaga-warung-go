package repository

import (
	"context"
	"jaga-warung-go/internal/module/inventory/domain"
	"jaga-warung-go/internal/shared/database"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

var _ domain.AdjustmentStockRepository = (*adjustmentStockRepository)(nil)

type adjustmentStockRepository struct {
	db *gorm.DB
}

func NewAdjustmentStockRepository(db *gorm.DB) domain.AdjustmentStockRepository {
	return &adjustmentStockRepository{db: db}
}

func (r *adjustmentStockRepository) Create(ctx context.Context, adjustment *domain.AdjustmentStock) error {
	model := &domain.AdjustmentStockModel{}
	model.FromDomain(adjustment)

	if err := database.FromContext(ctx, r.db).Create(model).Error; err != nil {
		return err
	}

	model.ToDomain(adjustment)

	return nil
}

func (r *adjustmentStockRepository) FindAllByProduct(ctx context.Context, productID *uuid.UUID, page, perPage int) ([]domain.AdjustmentStock, int64, error) {
	var models []domain.AdjustmentStockModel
	var count int64

	q := database.FromContext(ctx, r.db).Model(&domain.AdjustmentStockModel{})
	if productID != nil {
		q = q.Where("product_id = ?", *productID)
	}

	if err := q.Count(&count).Error; err != nil {
		return nil, 0, err
	}

	offset := (page - 1) * perPage
	if err := q.Order("created_at DESC").Offset(offset).Limit(perPage).Find(&models).Error; err != nil {
		return nil, 0, err
	}

	adjustments := make([]domain.AdjustmentStock, len(models))
	for i, model := range models {
		model.ToDomain(&adjustments[i])
	}

	return adjustments, count, nil
}
