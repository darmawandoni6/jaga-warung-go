package service

import (
	"context"
	"jaga-warung-go/internal/module/catalog/provider"
	"jaga-warung-go/internal/module/inventory/domain"
	adjustmentstock "jaga-warung-go/internal/module/inventory/dto/adjustment_stock"
	"jaga-warung-go/internal/shared/database"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type AdjustmentStockService struct {
	repo            domain.AdjustmentStockRepository
	productProvider provider.AdjustmentStockProvider
	db              *gorm.DB
}

func NewAdjustmentStockService(
	repo domain.AdjustmentStockRepository,
	productProvider provider.AdjustmentStockProvider,
	db *gorm.DB,
) *AdjustmentStockService {
	return &AdjustmentStockService{
		repo:            repo,
		productProvider: productProvider,
		db:              db,
	}
}

func (s *AdjustmentStockService) CreateAdjustment(ctx context.Context, req *adjustmentstock.CreateRequest) (*domain.AdjustmentStock, error) {
	var result *domain.AdjustmentStock

	err := database.WithTx(ctx, s.db, func(txCtx context.Context) error {
		product, err := s.productProvider.GetActiveProductForUpdate(txCtx, req.ProductID)
		if err != nil {
			return err
		}

		adjustment, err := domain.NewAdjustmentStock(product.ID, product.Stok, req.Jumlah, req.Jenis, req.Alasan)
		if err != nil {
			return err
		}

		if err := s.productProvider.UpdateStock(txCtx, product.ID, adjustment.StokAkhir); err != nil {
			return err
		}

		if err := s.repo.Create(txCtx, adjustment); err != nil {
			return err
		}

		result = adjustment
		return nil
	})
	if err != nil {
		return nil, err
	}

	return result, nil
}

func (s *AdjustmentStockService) FindAllByProduct(ctx context.Context, productID *uuid.UUID, page, perPage int) ([]domain.AdjustmentStock, int64, error) {
	return s.repo.FindAllByProduct(ctx, productID, page, perPage)
}
