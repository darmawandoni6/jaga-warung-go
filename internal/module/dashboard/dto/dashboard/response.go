package dashboard

import (
	"jaga-warung-go/internal/module/dashboard/domain"
	"time"

	"github.com/google/uuid"
)

type PeriodResponse struct {
	From string `json:"from"`
	To   string `json:"to"`
}

type SummaryResponse struct {
	TotalSales           float64 `json:"total_sales"`
	TotalTransactions    int64   `json:"total_transactions"`
	TotalProductsSold    int64   `json:"total_products_sold"`
	NetProfit            float64 `json:"net_profit"`
	OutstandingDebtTotal float64 `json:"outstanding_debt_total"`
	OutstandingDebtCount int64   `json:"outstanding_debt_count"`
}

type ChartPointResponse struct {
	Date  string  `json:"date"`
	Total float64 `json:"total"`
}

type BestSellerResponse struct {
	ProductID    uuid.UUID `json:"product_id"`
	ProductName  string    `json:"product_name"`
	CategoryName string    `json:"category_name"`
	ImageURL     string    `json:"image_url"`
	QuantitySold int64     `json:"quantity_sold"`
}

type LowStockProductResponse struct {
	ProductID   uuid.UUID `json:"product_id"`
	Name        string    `json:"name"`
	Stok        int       `json:"stok"`
	StokMinimum int       `json:"stok_minimum"`
	Satuan      string    `json:"satuan"`
}

type Response struct {
	Period           PeriodResponse            `json:"period"`
	Summary          SummaryResponse           `json:"summary"`
	SalesChart       []ChartPointResponse      `json:"sales_chart"`
	BestSellers      []BestSellerResponse      `json:"best_sellers"`
	LowStockProducts []LowStockProductResponse `json:"low_stock_products"`
}

func ToResponse(data *domain.Dashboard, from, to time.Time) Response {
	chart := make([]ChartPointResponse, len(data.SalesChart))
	for i, p := range data.SalesChart {
		chart[i] = ChartPointResponse{Date: p.Date, Total: p.Total}
	}

	bestSellers := make([]BestSellerResponse, len(data.BestSellers))
	for i, b := range data.BestSellers {
		bestSellers[i] = BestSellerResponse{
			ProductID:    b.ProductID,
			ProductName:  b.ProductName,
			CategoryName: b.CategoryName,
			ImageURL:     b.ImageURL,
			QuantitySold: b.QuantitySold,
		}
	}

	lowStock := make([]LowStockProductResponse, len(data.LowStockProducts))
	for i, p := range data.LowStockProducts {
		lowStock[i] = LowStockProductResponse{
			ProductID:   p.ProductID,
			Name:        p.Name,
			Stok:        p.Stok,
			StokMinimum: p.StokMinimum,
			Satuan:      p.Satuan,
		}
	}

	return Response{
		Period: PeriodResponse{
			From: from.Format("2006-01-02"),
			To:   to.Format("2006-01-02"),
		},
		Summary: SummaryResponse{
			TotalSales:           data.Summary.TotalSales,
			TotalTransactions:    data.Summary.TotalTransactions,
			TotalProductsSold:    data.Summary.TotalProductsSold,
			NetProfit:            data.Summary.NetProfit,
			OutstandingDebtTotal: data.Summary.OutstandingDebtTotal,
			OutstandingDebtCount: data.Summary.OutstandingDebtCount,
		},
		SalesChart:       chart,
		BestSellers:      bestSellers,
		LowStockProducts: lowStock,
	}
}
