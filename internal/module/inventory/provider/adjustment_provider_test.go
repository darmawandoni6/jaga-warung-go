package provider

import (
	"context"
	"errors"
	"reflect"
	"testing"

	"jaga-warung-go/internal/module/catalog/domain"
	inventorydomain "jaga-warung-go/internal/module/inventory/domain"

	"github.com/google/uuid"
)

type recordingProductProvider struct {
	locks   []uuid.UUID
	updates []uuid.UUID
	failID  *uuid.UUID
}

func (p *recordingProductProvider) GetActiveProductForUpdate(_ context.Context, id uuid.UUID) (*domain.Product, error) {
	p.locks = append(p.locks, id)
	if p.failID != nil && id == *p.failID {
		return nil, errors.New("product lock failed")
	}
	return &domain.Product{ID: id, Stok: 10, Aktif: true}, nil
}

func (p *recordingProductProvider) UpdateStock(_ context.Context, id uuid.UUID, _ int) error {
	p.updates = append(p.updates, id)
	return nil
}

type recordingAdjustmentRepo struct {
	created []uuid.UUID
}

func (r *recordingAdjustmentRepo) Create(_ context.Context, adjustment *inventorydomain.AdjustmentStock) error {
	r.created = append(r.created, adjustment.ProductID)
	return nil
}

func (r *recordingAdjustmentRepo) FindAllByProduct(context.Context, *uuid.UUID, int, int) ([]inventorydomain.AdjustmentStock, int64, error) {
	return nil, 0, nil
}

func TestCreateAdjustmentsSortsAndStopsOnError(t *testing.T) {
	low := uuid.MustParse("00000000-0000-0000-0000-000000000001")
	mid := uuid.MustParse("00000000-0000-0000-0000-000000000002")
	high := uuid.MustParse("00000000-0000-0000-0000-000000000003")

	products := &recordingProductProvider{}
	repo := &recordingAdjustmentRepo{}
	provider := NewAdjustmentProvider(products, repo)
	inputs := []AdjustmentInput{
		{ProductID: high, Jumlah: 1, Jenis: AdjustmentTypeOut, Alasan: "test"},
		{ProductID: low, Jumlah: 1, Jenis: AdjustmentTypeOut, Alasan: "test"},
		{ProductID: mid, Jumlah: 1, Jenis: AdjustmentTypeOut, Alasan: "test"},
	}

	if err := provider.CreateAdjustments(context.Background(), inputs); err != nil {
		t.Fatalf("CreateAdjustments() error = %v", err)
	}
	want := []uuid.UUID{low, mid, high}
	if !reflect.DeepEqual(products.locks, want) {
		t.Fatalf("lock order = %v, want %v", products.locks, want)
	}
	if !reflect.DeepEqual(repo.created, want) {
		t.Fatalf("create order = %v, want %v", repo.created, want)
	}

	failingProducts := &recordingProductProvider{failID: &mid}
	failingRepo := &recordingAdjustmentRepo{}
	failingProvider := NewAdjustmentProvider(failingProducts, failingRepo)
	if err := failingProvider.CreateAdjustments(context.Background(), inputs); err == nil {
		t.Fatal("CreateAdjustments() error = nil, want error")
	}
	if !reflect.DeepEqual(failingProducts.locks, []uuid.UUID{low, mid}) {
		t.Fatalf("stop lock order = %v, want [%v %v]", failingProducts.locks, low, mid)
	}
	if !reflect.DeepEqual(failingRepo.created, []uuid.UUID{low}) {
		t.Fatalf("stop create order = %v, want [%v]", failingRepo.created, low)
	}
}
