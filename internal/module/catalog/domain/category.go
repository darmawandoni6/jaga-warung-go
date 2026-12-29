package domain

import (
	"context"
	"jaga-warung-go/internal/shared/apperr"
	"time"

	"github.com/google/uuid"
)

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
