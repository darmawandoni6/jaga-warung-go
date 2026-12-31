package provider

import (
	"context"
	"jaga-warung-go/internal/module/catalog/domain"

	"github.com/google/uuid"
)

type AdjustmentStockProvider interface {
	GetActiveProductForUpdate(ctx context.Context, id uuid.UUID) (*domain.Product, error)
	UpdateStock(ctx context.Context, id uuid.UUID, stok int) error
}

type adjustmentStockProvider struct {
	productRepo domain.ProductRepository
}

func NewAdjustmentStockProvider(productRepo domain.ProductRepository) AdjustmentStockProvider {
	return &adjustmentStockProvider{productRepo: productRepo}
}

func (p *adjustmentStockProvider) GetActiveProductForUpdate(ctx context.Context, id uuid.UUID) (*domain.Product, error) {
	product, err := p.productRepo.FindByIDForUpdate(ctx, id)
	if err != nil {
		return nil, err
	}

	if !product.Aktif {
		return nil, domain.ErrProductInactive
	}

	return product, nil
}

func (p *adjustmentStockProvider) UpdateStock(ctx context.Context, id uuid.UUID, stok int) error {
	return p.productRepo.UpdateStock(ctx, id, stok)
}
