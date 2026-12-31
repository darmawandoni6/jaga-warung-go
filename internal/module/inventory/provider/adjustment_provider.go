package provider

import (
	"bytes"
	"context"
	catalogProvider "jaga-warung-go/internal/module/catalog/provider"
	"jaga-warung-go/internal/module/inventory/domain"
	"sort"

	"github.com/google/uuid"
)

const AdjustmentTypeOut = "keluar"

type AdjustmentInput struct {
	ProductID     uuid.UUID
	Jumlah        int
	Jenis         string
	Alasan        string
	ReferenceType string
	ReferenceID   *uuid.UUID
}

type AdjustmentProvider interface {
	CreateAdjustment(ctx context.Context, input AdjustmentInput) (*domain.AdjustmentStock, error)
	CreateAdjustments(ctx context.Context, inputs []AdjustmentInput) error
}

type adjustmentProvider struct {
	productProvider catalogProvider.AdjustmentStockProvider
	repo            domain.AdjustmentStockRepository
}

func NewAdjustmentProvider(productProvider catalogProvider.AdjustmentStockProvider, repo domain.AdjustmentStockRepository) AdjustmentProvider {
	return &adjustmentProvider{
		productProvider: productProvider,
		repo:            repo,
	}
}

func (p *adjustmentProvider) CreateAdjustment(ctx context.Context, input AdjustmentInput) (*domain.AdjustmentStock, error) {
	product, err := p.productProvider.GetActiveProductForUpdate(ctx, input.ProductID)
	if err != nil {
		return nil, err
	}

	adjustment, err := domain.NewAdjustmentStock(product.ID, product.Stok, input.Jumlah, domain.AdjustmentStockType(input.Jenis), input.Alasan)
	if err != nil {
		return nil, err
	}

	if input.ReferenceType != "" && input.ReferenceID != nil {
		refType := input.ReferenceType
		refID := *input.ReferenceID
		adjustment.ReferenceType = &refType
		adjustment.ReferenceID = &refID
	}

	if err := p.productProvider.UpdateStock(ctx, product.ID, adjustment.StokAkhir); err != nil {
		return nil, err
	}

	if err := p.repo.Create(ctx, adjustment); err != nil {
		return nil, err
	}

	return adjustment, nil
}

func (p *adjustmentProvider) CreateAdjustments(ctx context.Context, inputs []AdjustmentInput) error {
	sorted := make([]AdjustmentInput, len(inputs))
	copy(sorted, inputs)
	sort.Slice(sorted, func(i, j int) bool {
		return bytes.Compare(sorted[i].ProductID[:], sorted[j].ProductID[:]) < 0
	})

	for _, input := range sorted {
		if _, err := p.CreateAdjustment(ctx, input); err != nil {
			return err
		}
	}

	return nil
}
