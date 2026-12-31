package provider

import (
	"context"
	"jaga-warung-go/internal/module/catalog/domain"

	"github.com/google/uuid"
)

var (
	ErrProductNotFound = domain.ErrProductNotFound
	ErrProductInactive = domain.ErrProductInactive
)

type ProductProvider interface {
	GetProduct(ctx context.Context, id uuid.UUID) (*domain.Product, error)
	GetProducts(ctx context.Context, ids []uuid.UUID) (map[uuid.UUID]domain.Product, error)
}

type productProvider struct {
	productRepo domain.ProductRepository
}

func NewProductProvider(productRepo domain.ProductRepository) ProductProvider {
	return &productProvider{productRepo: productRepo}
}

func (p *productProvider) GetProduct(ctx context.Context, id uuid.UUID) (*domain.Product, error) {
	return p.productRepo.FindByID(ctx, id)
}

func (p *productProvider) GetProducts(ctx context.Context, ids []uuid.UUID) (map[uuid.UUID]domain.Product, error) {
	if len(ids) == 0 {
		return map[uuid.UUID]domain.Product{}, domain.ErrProductNotFound
	}
	return p.productRepo.FindInIDs(ctx, ids)
}
