package dashboard

import (
	"testing"
	"time"

	"jaga-warung-go/internal/module/dashboard/domain"

	"github.com/google/uuid"
)

func TestToResponseIncludesBestSellerImage(t *testing.T) {
	productID := uuid.New()
	now := time.Date(2027, 1, 15, 0, 0, 0, 0, time.UTC)
	resp := ToResponse(&domain.Dashboard{
		BestSellers: []domain.BestSeller{{
			ProductID:    productID,
			ProductName:  "Indomie",
			CategoryName: "Makanan",
			ImageURL:     "https://example.com/indomie.png",
			QuantitySold: 12,
		}},
	}, now, now)

	if len(resp.BestSellers) != 1 || resp.BestSellers[0].ImageURL != "https://example.com/indomie.png" {
		t.Fatalf("best sellers = %+v", resp.BestSellers)
	}
}
