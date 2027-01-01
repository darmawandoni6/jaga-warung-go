package domain

import (
	"errors"
	"testing"

	"github.com/google/uuid"
)

func TestOrderRecalculateTotal(t *testing.T) {
	order := &Order{
		ID: uuid.New(),
		Items: []OrderItem{
			{ProductID: uuid.New(), HargaSatuan: 1500, Jumlah: 2},
			{ProductID: uuid.New(), HargaSatuan: 2500, Jumlah: 1},
		},
	}

	order.RecalculateTotal()

	if order.Total != 5500 {
		t.Fatalf("total = %v, want 5500", order.Total)
	}
	if order.Items[0].Subtotal != 3000 {
		t.Fatalf("item 0 subtotal = %v, want 3000", order.Items[0].Subtotal)
	}
	if order.Items[0].OrderID != order.ID {
		t.Fatalf("item order id = %v, want %v", order.Items[0].OrderID, order.ID)
	}
}

func TestOrderDiscountAndValidation(t *testing.T) {
	newOrder := func() *Order {
		return &Order{
			ID: uuid.New(),
			Items: []OrderItem{
				{ProductID: uuid.New(), HargaSatuan: 10000, Jumlah: 2},
			},
		}
	}

	order := newOrder()
	order.DiscountType = DiscountTypeNominal
	order.DiscountValue = 2500
	if err := order.ValidateDiscount(); err != nil {
		t.Fatalf("nominal discount error = %v", err)
	}
	order.RecalculateTotal()
	if order.Total != 17500 || order.DiscountAmount() != 2500 {
		t.Fatalf("nominal total = %v discount = %v, want 17500/2500", order.Total, order.DiscountAmount())
	}

	order = newOrder()
	order.DiscountType = DiscountTypePercent
	order.DiscountValue = 10
	if err := order.ValidateDiscount(); err != nil {
		t.Fatalf("percent discount error = %v", err)
	}
	order.RecalculateTotal()
	if order.Total != 18000 || order.DiscountAmount() != 2000 {
		t.Fatalf("percent total = %v discount = %v, want 18000/2000", order.Total, order.DiscountAmount())
	}

	order = newOrder()
	order.DiscountType = DiscountTypePercent
	order.DiscountValue = 101
	if !errors.Is(order.ValidateDiscount(), ErrOrderDiscountPercent) {
		t.Fatalf("percent >100 error = %v", order.ValidateDiscount())
	}

	order = newOrder()
	order.DiscountType = DiscountTypeNominal
	order.DiscountValue = 20000
	if !errors.Is(order.ValidateDiscount(), ErrOrderInvalidTotal) {
		t.Fatalf("full discount error = %v", order.ValidateDiscount())
	}

	order = newOrder()
	order.DiscountType = DiscountTypeNominal
	order.DiscountValue = 25000
	if !errors.Is(order.ValidateDiscount(), ErrOrderDiscountExceeds) {
		t.Fatalf("excess discount error = %v", order.ValidateDiscount())
	}
}
