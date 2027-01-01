package repository

import (
	"context"
	"errors"
	"jaga-warung-go/internal/module/catalog/domain"
	"jaga-warung-go/internal/shared/database"
	"strings"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgconn"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

var _ domain.ProductRepository = (*productRepository)(nil)

var likeEscaper = strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`)

type productRepository struct {
	db *gorm.DB
}

func NewProductRepository(db *gorm.DB) domain.ProductRepository {
	return &productRepository{db: db}
}

func (r *productRepository) CreateProduct(ctx context.Context, product *domain.Product) error {
	var model domain.ProductModel
	product.ToProductModel(&model)

	if err := r.db.WithContext(ctx).Create(&model).Error; err != nil {
		if errors.Is(err, gorm.ErrDuplicatedKey) {
			return domain.ErrProductBarcodeExists
		}
		return err
	}
	model.ToProduct(product)

	return nil
}

func (r *productRepository) UpdateProduct(ctx context.Context, product *domain.Product) error {
	res := r.db.WithContext(ctx).
		Model(&domain.ProductModel{}).
		Where("id = ?", product.ID).
		Updates(map[string]any{
			"name":         product.Name,
			"barcode":      product.Barcode,
			"image_url":    product.ImageURL,
			"harga_modal":  product.HargaModal,
			"harga_jual":   product.HargaJual,
			"stok":         product.Stok,
			"stok_minimum": product.StokMinimum,
			"satuan":       product.Satuan,
			"aktif":        product.Aktif,
			"category_id":  product.CategoryID,
		})
	if res.Error != nil {
		if errors.Is(res.Error, gorm.ErrDuplicatedKey) {
			return domain.ErrProductBarcodeExists
		}
		return res.Error
	}
	if res.RowsAffected == 0 {
		return domain.ErrProductNotFound
	}

	return nil
}

func (r *productRepository) DeactivateProduct(ctx context.Context, id uuid.UUID) error {
	res := r.db.WithContext(ctx).
		Model(&domain.ProductModel{}).
		Where("id = ?", id).
		Update("aktif", false)
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return domain.ErrProductNotFound
	}

	return nil
}

func (r *productRepository) DeleteProduct(ctx context.Context, id uuid.UUID) error {
	res := r.db.WithContext(ctx).Delete(&domain.ProductModel{}, "id = ?", id)
	if res.Error != nil {
		var pgErr *pgconn.PgError
		if errors.As(res.Error, &pgErr) && pgErr.Code == "23503" {
			return domain.ErrProductHasRelations
		}
		return res.Error
	}
	if res.RowsAffected == 0 {
		return domain.ErrProductNotFound
	}

	return nil
}

func (r *productRepository) FindAllProducts(ctx context.Context, filter domain.ProductFilter) ([]domain.Product, int64, error) {
	query := r.db.WithContext(ctx).Model(&domain.ProductModel{})

	if filter.Search != "" {
		pattern := "%" + likeEscaper.Replace(filter.Search) + "%"
		query = query.Where("(name ILIKE ? OR barcode ILIKE ?)", pattern, pattern)
	}
	if filter.CategoryID != nil {
		query = query.Where("category_id = ?", *filter.CategoryID)
	}
	if filter.Aktif != nil {
		query = query.Where("aktif = ?", *filter.Aktif)
	}
	if filter.LowStock {
		query = query.Where("stok <= stok_minimum")
	}

	var total int64
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	sortColumns := map[string]string{
		"name":       "name",
		"harga_jual": "harga_jual",
		"stok":       "stok",
		"created_at": "created_at",
	}
	column, ok := sortColumns[filter.SortBy]
	if !ok {
		column = "created_at"
	}
	dir := "DESC"
	if strings.EqualFold(filter.SortDir, "asc") {
		dir = "ASC"
	}

	var models []domain.ProductModel
	err := query.
		Preload("Category").
		Order(column + " " + dir).
		Offset((filter.Page - 1) * filter.PerPage).
		Limit(filter.PerPage).
		Find(&models).Error
	if err != nil {
		return nil, 0, err
	}

	products := make([]domain.Product, len(models))
	for i := range models {
		models[i].ToProduct(&products[i])
	}

	return products, total, nil
}

func (r *productRepository) FindActiveProducts(ctx context.Context, search string) ([]domain.Product, error) {
	query := r.db.WithContext(ctx).
		Model(&domain.ProductModel{}).
		Where("aktif = ?", true)

	if search != "" {
		pattern := "%" + likeEscaper.Replace(search) + "%"
		query = query.Where("(name ILIKE ? OR barcode ILIKE ?)", pattern, pattern)
	}

	var models []domain.ProductModel
	if err := query.Order("name ASC").Find(&models).Error; err != nil {
		return nil, err
	}

	products := make([]domain.Product, len(models))
	for i := range models {
		models[i].ToProduct(&products[i])
	}

	return products, nil
}

func (r *productRepository) FindByID(ctx context.Context, id uuid.UUID) (*domain.Product, error) {
	var model domain.ProductModel
	if err := database.FromContext(ctx, r.db).Preload("Category").First(&model, "id = ?", id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, domain.ErrProductNotFound
		}
		return nil, err
	}

	product := &domain.Product{}
	model.ToProduct(product)

	return product, nil
}

func (r *productRepository) FindByIDForUpdate(ctx context.Context, id uuid.UUID) (*domain.Product, error) {
	var model domain.ProductModel
	if err := database.FromContext(ctx, r.db).
		Clauses(clause.Locking{Strength: "UPDATE"}).
		First(&model, "id = ?", id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, domain.ErrProductNotFound
		}
		return nil, err
	}

	product := &domain.Product{}
	model.ToProduct(product)

	return product, nil
}

func (r *productRepository) UpdateStock(ctx context.Context, id uuid.UUID, stok int) error {
	res := database.FromContext(ctx, r.db).
		Model(&domain.ProductModel{}).
		Where("id = ?", id).
		Update("stok", stok)
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return domain.ErrProductNotFound
	}

	return nil
}

func (r *productRepository) FindInIDs(ctx context.Context, ids []uuid.UUID) (map[uuid.UUID]domain.Product, error) {
	if len(ids) == 0 {
		return map[uuid.UUID]domain.Product{}, nil
	}

	var models []domain.ProductModel
	err := database.FromContext(ctx, r.db).
		Where("id IN ?", ids).
		Find(&models).Error
	if err != nil {
		return nil, err
	}

	products := make(map[uuid.UUID]domain.Product, len(models))
	for i := range models {
		var p domain.Product
		models[i].ToProduct(&p)
		products[p.ID] = p
	}
	return products, nil
}
