package repository

import (
	"context"
	"errors"
	"jaga-warung-go/internal/module/catalog/domain"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgconn"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

var _ domain.CategoryRepository = (*categoryRepository)(nil)

type categoryRepository struct {
	db *gorm.DB
}

func NewCategoryRepository(db *gorm.DB) *categoryRepository {
	return &categoryRepository{db: db}
}

func (r *categoryRepository) Create(ctx context.Context, category *domain.Category) error {
	var model domain.CategoryModel
	model.FromDomain(category)

	if err := r.db.WithContext(ctx).Create(&model).Error; err != nil {
		if errors.Is(err, gorm.ErrDuplicatedKey) {
			return domain.ErrCategoryNameTaken
		}
		return err
	}
	model.ToDomain(category)

	return nil
}

func (r *categoryRepository) Delete(ctx context.Context, id uuid.UUID) error {
	res := r.db.WithContext(ctx).Delete(&domain.CategoryModel{}, "id = ?", id)
	if res.Error != nil {
		var pgErr *pgconn.PgError
		if errors.As(res.Error, &pgErr) && pgErr.Code == "23503" {
			return domain.ErrCategoryHasProducts
		}
		return res.Error
	}
	if res.RowsAffected == 0 {
		return domain.ErrCategoryNotFound
	}
	return nil
}

func (r *categoryRepository) FindAll(ctx context.Context) ([]domain.Category, error) {
	var rows []domain.CategoryModel
	if err := r.db.WithContext(ctx).Order("created_at DESC").Find(&rows).Error; err != nil {
		return nil, err
	}

	categories := make([]domain.Category, len(rows))
	for i := range rows {
		rows[i].ToDomain(&categories[i])
	}

	return categories, nil
}

func (r *categoryRepository) FindByID(ctx context.Context, id uuid.UUID) (*domain.Category, error) {
	var model domain.CategoryModel
	var category domain.Category
	if err := r.db.WithContext(ctx).First(&model, "id = ?", id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, domain.ErrCategoryNotFound
		}
		return nil, err
	}

	model.ToDomain(&category)

	return &category, nil

}

func (r *categoryRepository) Update(ctx context.Context, category *domain.Category) error {
	var model domain.CategoryModel
	res := r.db.WithContext(ctx).
		Model(&model).Clauses(clause.Returning{}).
		Where("id = ?", category.ID).
		Updates(map[string]any{
			"name": category.Name,
		})
	if res.Error != nil {
		if errors.Is(res.Error, gorm.ErrDuplicatedKey) {
			return domain.ErrCategoryNameTaken
		}
		return res.Error
	}
	if res.RowsAffected == 0 {
		return domain.ErrCategoryNotFound
	}

	model.ToDomain(category)

	return nil
}
