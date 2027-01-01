package domain

import (
	"context"
	"time"

	"github.com/google/uuid"
)

type Summary struct {
	TotalSales           float64
	TotalTransactions    int64
	TotalProductsSold    int64
	NetProfit            float64
	OutstandingDebtTotal float64
	OutstandingDebtCount int64
}

type SalesPoint struct {
	Date  string
	Total float64
}

type BestSeller struct {
	ProductID    uuid.UUID
	ProductName  string
	CategoryName string
	ImageURL     string
	QuantitySold int64
}

type LowStockProduct struct {
	ProductID   uuid.UUID
	Name        string
	Stok        int
	StokMinimum int
	Satuan      string
}

type Dashboard struct {
	Summary          Summary
	SalesChart       []SalesPoint
	BestSellers      []BestSeller
	LowStockProducts []LowStockProduct
}

type Repository interface {
	GetDashboard(ctx context.Context, userPhone string, from, to time.Time) (*Dashboard, error)
}
