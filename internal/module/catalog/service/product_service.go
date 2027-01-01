package service

import (
	"context"
	"jaga-warung-go/internal/module/catalog/domain"
	"jaga-warung-go/internal/module/catalog/dto/product"

	"github.com/google/uuid"
)

type ProductService struct {
	repo domain.ProductRepository
}

func NewProductService(repo domain.ProductRepository) *ProductService {
	return &ProductService{repo: repo}
}

func (s *ProductService) CreateProduct(ctx context.Context, req *product.CreateProductRequest) error {
	aktif := true
	if req.Aktif != nil {
		aktif = *req.Aktif
	}

	product := &domain.Product{
		Name:        req.Name,
		Barcode:     req.Barcode,
		ImageURL:    req.ImageURL,
		HargaModal:  req.HargaModal,
		HargaJual:   req.HargaJual,
		Stok:        req.Stok,
		StokMinimum: req.StokMinimum,
		CategoryID:  req.CategoryID,
		Satuan:      req.Satuan,
		Aktif:       aktif,
	}

	if err := product.ValidatePrice(); err != nil {
		return err
	}

	return s.repo.CreateProduct(ctx, product)
}

func (s *ProductService) UpdateProduct(ctx context.Context, id uuid.UUID, req *product.UpdateRequest) (*domain.Product, error) {
	existing, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, err
	}

	existing.Name = req.Name
	existing.Barcode = req.Barcode
	existing.ImageURL = req.ImageURL
	existing.HargaModal = req.HargaModal
	existing.HargaJual = req.HargaJual
	existing.Stok = req.Stok
	existing.StokMinimum = req.StokMinimum
	existing.Satuan = req.Satuan
	existing.Aktif = *req.Aktif
	existing.CategoryID = req.CategoryID

	if err := existing.ValidatePrice(); err != nil {
		return nil, err
	}

	if err := s.repo.UpdateProduct(ctx, existing); err != nil {
		return nil, err
	}

	return existing, nil
}

func (s *ProductService) DeactivateProduct(ctx context.Context, id uuid.UUID) error {
	return s.repo.DeactivateProduct(ctx, id)
}

func (s *ProductService) DeleteProduct(ctx context.Context, id uuid.UUID) error {
	return s.repo.DeleteProduct(ctx, id)
}

func (s *ProductService) ListActiveProducts(ctx context.Context, search string) ([]domain.Product, error) {
	return s.repo.FindActiveProducts(ctx, search)
}

func (s *ProductService) ListProduct(ctx context.Context, req *product.ListRequest) (product.ListResponse, error) {
	search := ""
	if req.Search != nil {
		search = *req.Search
	}

	filter := domain.ProductFilter{
		Search:     search,
		CategoryID: req.CategoryID,
		Aktif:      req.Aktif,
		LowStock:   req.LowStock != nil && *req.LowStock,
		Page:       req.Page,
		PerPage:    req.PerPage,
		SortBy:     *req.SortBy,
		SortDir:    *req.SortDir,
	}

	products, total, err := s.repo.FindAllProducts(ctx, filter)
	if err != nil {
		return product.ListResponse{}, err
	}

	return product.ToListResponse(products, total, req.Page, req.PerPage), nil
}
