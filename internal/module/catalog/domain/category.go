package domain

import (
	"context"
	"jaga-warung-go/internal/shared/apperr"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type CategoryModel struct {
	ID        uuid.UUID `gorm:"type:uuid;primaryKey"`
	Name      string    `gorm:"type:varchar(100);not null;uniqueIndex"`
	CreatedAt time.Time
	UpdatedAt time.Time
}

func (m *CategoryModel) TableName() string {
	return "categories"
}

func (m *CategoryModel) BeforeCreate(*gorm.DB) error {
	if m.ID == uuid.Nil {
		id, err := uuid.NewV7()

		if err != nil {
			return err
		}
		m.ID = id
	}
	return nil
}

type Category struct {
	ID        uuid.UUID
	Name      string
	CreatedAt time.Time
	UpdatedAt time.Time
}

type CategoryRepository interface {
	Create(ctx context.Context, category *Category) error
	FindByID(ctx context.Context, id uuid.UUID) (*Category, error)
	FindAll(ctx context.Context) ([]Category, error)
	Update(ctx context.Context, category *Category) error
	Delete(ctx context.Context, id uuid.UUID) error
}

var (
	ErrCategoryNotFound    = apperr.New(apperr.CodeNotFound, "kategori tidak ditemukan")
	ErrCategoryNameTaken   = apperr.New(apperr.CodeAlreadyExists, "nama kategori sudah dipakai")
	ErrCategoryHasProducts = apperr.New(apperr.CodeInvalidInput, "kategori masih memiliki produk")
)

func (m *CategoryModel) FromDomain(category *Category) {
	m.Name = category.Name
	m.CreatedAt = category.CreatedAt
	m.UpdatedAt = category.UpdatedAt
}

func (m *CategoryModel) ToDomain(category *Category) {
	category.ID = m.ID
	category.Name = m.Name
	category.CreatedAt = m.CreatedAt
	category.UpdatedAt = m.UpdatedAt

}
