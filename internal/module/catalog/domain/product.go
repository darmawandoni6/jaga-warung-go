package domain

import (
	"context"
	"jaga-warung-go/internal/shared/apperr"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type ProductModel struct {
	ID          uuid.UUID `gorm:"type:uuid;primaryKey"`
	Name        string    `gorm:"size:200;not null" `
	Barcode     string    `gorm:"uniqueIndex;size:64"`
	ImageURL    string    `gorm:"type:varchar(500);not null;default:''"`
	HargaModal  float64   `gorm:"not null;default:0" `
	HargaJual   float64   `gorm:"not null;default:0" `
	Stok        int       `gorm:"not null;default:0" `
	StokMinimum int       `gorm:"not null;default:0" `
	Satuan      string    `gorm:"size:20;not null;default:pcs" `
	Aktif       bool      `gorm:"not null;default:true"`
	CategoryID  uuid.UUID `gorm:"type:uuid;not null;index"`
	Category    *Category `gorm:"foreignKey:CategoryID;omitempty"`

	CreatedAt time.Time
	UpdatedAt time.Time
}

func (ProductModel) TableName() string {
	return "products"
}

func (p *ProductModel) BeforeCreate(*gorm.DB) error {
	if p.ID == uuid.Nil {
		id, err := uuid.NewV7()
		if err != nil {
			return err
		}
		p.ID = id
	}

	if p.Satuan == "" {
		p.Satuan = "pcs"
	}

	return nil
}

type Product struct {
	ID          uuid.UUID
	Name        string
	Barcode     string
	ImageURL    string
	HargaModal  float64
	HargaJual   float64
	Stok        int
	StokMinimum int
	Satuan      string
	Aktif       bool
	CategoryID  uuid.UUID
	Category    *Category
}

type ProductFilter struct {
	Search     string
	CategoryID *uuid.UUID
	Aktif      *bool
	LowStock   bool
	Page       int
	PerPage    int
	SortBy     string
	SortDir    string
}

var (
	ErrProductNotFound      = apperr.New(apperr.CodeNotFound, "product tidak ditemukan")
	ErrProductBarcodeExists = apperr.New(apperr.CodeAlreadyExists, "product barcode sudah ada")
	ErrProductInactive      = apperr.New(apperr.CodeInvalidInput, "product tidak aktif")
	ErrProductHasRelations  = apperr.New(apperr.CodeInvalidInput, "produk masih memiliki relasi")
	ErrInvalidSellingPrice  = apperr.New(apperr.CodeInvalidInput, "harga jual harus lebih besar dari harga modal")
)

type ProductRepository interface {
	CreateProduct(ctx context.Context, product *Product) error
	UpdateProduct(ctx context.Context, product *Product) error
	DeactivateProduct(ctx context.Context, id uuid.UUID) error
	DeleteProduct(ctx context.Context, id uuid.UUID) error
	FindAllProducts(ctx context.Context, filter ProductFilter) ([]Product, int64, error)
	FindActiveProducts(ctx context.Context, search string) ([]Product, error)
	FindByID(ctx context.Context, id uuid.UUID) (*Product, error)
	FindByIDForUpdate(ctx context.Context, id uuid.UUID) (*Product, error)
	UpdateStock(ctx context.Context, id uuid.UUID, stok int) error
	FindInIDs(ctx context.Context, ids []uuid.UUID) (map[uuid.UUID]Product, error)
}

func (p *ProductModel) ToProduct(payload *Product) {
	payload.ID = p.ID
	payload.Name = p.Name
	payload.Barcode = p.Barcode
	payload.ImageURL = p.ImageURL
	payload.HargaModal = p.HargaModal
	payload.HargaJual = p.HargaJual
	payload.Stok = p.Stok
	payload.StokMinimum = p.StokMinimum
	payload.Satuan = p.Satuan
	payload.Aktif = p.Aktif
	payload.CategoryID = p.CategoryID
	payload.Category = p.Category
}

func (p *Product) ToProductModel(productModel *ProductModel) {
	productModel.ID = p.ID
	productModel.Name = p.Name
	productModel.Barcode = p.Barcode
	productModel.ImageURL = p.ImageURL
	productModel.HargaModal = p.HargaModal
	productModel.HargaJual = p.HargaJual
	productModel.Stok = p.Stok
	productModel.StokMinimum = p.StokMinimum
	productModel.Satuan = p.Satuan
	productModel.Aktif = p.Aktif
	productModel.CategoryID = p.CategoryID
}

func (p *Product) ValidatePrice() error {
	if p.HargaJual <= p.HargaModal {
		return ErrInvalidSellingPrice
	}

	return nil
}

func (p *Product) ChangePrice(hargaModal float64, hargaJual float64) error {
	p.HargaModal = hargaModal
	p.HargaJual = hargaJual

	return p.ValidatePrice()
}
