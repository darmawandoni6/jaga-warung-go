package domain

import (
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
