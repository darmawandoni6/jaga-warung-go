package service

import (
	"context"
	"jaga-warung-go/internal/module/catalog/domain"
	"jaga-warung-go/internal/module/catalog/dto/category"

	"github.com/google/uuid"
)

type CategoryService struct {
	repo domain.CategoryRepository
}

func NewCategoryService(repo domain.CategoryRepository) *CategoryService {
	return &CategoryService{repo: repo}
}

func (s *CategoryService) CreateCategory(ctx context.Context, req *category.CreateRequest) (*domain.Category, error) {
	category := &domain.Category{
		Name: req.Name,
	}

	err := s.repo.Create(ctx, category)
	if err != nil {
		return nil, err
	}

	return category, nil
}

func (s *CategoryService) GetCategoryByID(ctx context.Context, id uuid.UUID) (*domain.Category, error) {
	return s.repo.FindByID(ctx, id)
}

func (s *CategoryService) GetAllCategories(ctx context.Context) ([]domain.Category, error) {
	return s.repo.FindAll(ctx)
}

func (s *CategoryService) UpdateCategory(ctx context.Context, req *category.UpdateRequest) (*domain.Category, error) {
	category := &domain.Category{
		ID:   req.ID,
		Name: req.Name,
	}

	err := s.repo.Update(ctx, category)
	if err != nil {
		return nil, err
	}

	return category, nil
}

func (s *CategoryService) DeleteCategory(ctx context.Context, id uuid.UUID) error {
	return s.repo.Delete(ctx, id)
}
