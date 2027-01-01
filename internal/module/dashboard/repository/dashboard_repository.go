package repository

import (
	"context"
	"jaga-warung-go/internal/module/dashboard/domain"
	"jaga-warung-go/internal/shared/database"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

var _ domain.Repository = (*dashboardRepository)(nil)

type dashboardRepository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) domain.Repository {
	return &dashboardRepository{db: db}
}

func (r *dashboardRepository) GetDashboard(ctx context.Context, userPhone string, from, to time.Time) (*domain.Dashboard, error) {
	db := database.FromContext(ctx, r.db)
	toExclusive := to.AddDate(0, 0, 1)

	result := &domain.Dashboard{
		SalesChart:       make([]domain.SalesPoint, 0),
		BestSellers:      make([]domain.BestSeller, 0),
		LowStockProducts: make([]domain.LowStockProduct, 0),
	}

	var orderSummary struct {
		TotalSales        float64
		TotalTransactions int64
	}
	if err := db.Raw(`
		SELECT COALESCE(SUM(o.total), 0) AS total_sales,
		       COUNT(*) AS total_transactions
		FROM orders o
		WHERE o.user_phone = ?
		  AND o.status = 'paid'
		  AND COALESCE(o.paid_at, o.created_at) >= ?
		  AND COALESCE(o.paid_at, o.created_at) < ?`,
		userPhone, from, toExclusive,
	).Scan(&orderSummary).Error; err != nil {
		return nil, err
	}

	var itemSummary struct {
		TotalProductsSold int64
		TotalCost         float64
	}
	if err := db.Raw(`
		SELECT COALESCE(SUM(oi.jumlah), 0) AS total_products_sold,
		       COALESCE(SUM(oi.harga_modal * oi.jumlah), 0) AS total_cost
		FROM order_items oi
		JOIN orders o ON o.id = oi.order_id
		WHERE o.user_phone = ?
		  AND o.status = 'paid'
		  AND COALESCE(o.paid_at, o.created_at) >= ?
		  AND COALESCE(o.paid_at, o.created_at) < ?`,
		userPhone, from, toExclusive,
	).Scan(&itemSummary).Error; err != nil {
		return nil, err
	}

	var debtSummary struct {
		Total float64
		Count int64
	}
	if err := db.Raw(`
		SELECT COALESCE(SUM(remaining_amount), 0) AS total,
		       COUNT(*) AS count
		FROM debts
		WHERE user_phone = ? AND status = 'active'`,
		userPhone,
	).Scan(&debtSummary).Error; err != nil {
		return nil, err
	}

	result.Summary = domain.Summary{
		TotalSales:           orderSummary.TotalSales,
		TotalTransactions:    orderSummary.TotalTransactions,
		TotalProductsSold:    itemSummary.TotalProductsSold,
		NetProfit:            orderSummary.TotalSales - itemSummary.TotalCost,
		OutstandingDebtTotal: debtSummary.Total,
		OutstandingDebtCount: debtSummary.Count,
	}

	var chartRows []struct {
		Date  string
		Total float64
	}
	if err := db.Raw(`
		SELECT to_char(COALESCE(o.paid_at, o.created_at) AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS date,
		       COALESCE(SUM(o.total), 0) AS total
		FROM orders o
		WHERE o.user_phone = ?
		  AND o.status = 'paid'
		  AND COALESCE(o.paid_at, o.created_at) >= ?
		  AND COALESCE(o.paid_at, o.created_at) < ?
		GROUP BY 1
		ORDER BY 1`,
		userPhone, from, toExclusive,
	).Scan(&chartRows).Error; err != nil {
		return nil, err
	}
	for _, row := range chartRows {
		result.SalesChart = append(result.SalesChart, domain.SalesPoint{Date: row.Date, Total: row.Total})
	}

	var sellerRows []struct {
		ProductID    uuid.UUID
		ProductName  string
		CategoryName string
		ImageURL     string
		QuantitySold int64
	}
	if err := db.Raw(`
		SELECT oi.product_id,
		       oi.product_name,
		       COALESCE(c.name, '') AS category_name,
		       COALESCE(p.image_url, '') AS image_url,
		       SUM(oi.jumlah) AS quantity_sold
		FROM order_items oi
		JOIN orders o ON o.id = oi.order_id
		LEFT JOIN products p ON p.id = oi.product_id
		LEFT JOIN categories c ON c.id = p.category_id
		WHERE o.user_phone = ?
		  AND o.status = 'paid'
		  AND COALESCE(o.paid_at, o.created_at) >= ?
		  AND COALESCE(o.paid_at, o.created_at) < ?
		GROUP BY oi.product_id, oi.product_name, c.name, p.image_url
		ORDER BY quantity_sold DESC, oi.product_name ASC
		LIMIT 5`,
		userPhone, from, toExclusive,
	).Scan(&sellerRows).Error; err != nil {
		return nil, err
	}
	for _, row := range sellerRows {
		result.BestSellers = append(result.BestSellers, domain.BestSeller{
			ProductID:    row.ProductID,
			ProductName:  row.ProductName,
			CategoryName: row.CategoryName,
			ImageURL:     row.ImageURL,
			QuantitySold: row.QuantitySold,
		})
	}

	var lowStockRows []struct {
		ID          uuid.UUID
		Name        string
		Stok        int
		StokMinimum int
		Satuan      string
	}
	if err := db.Raw(`
		SELECT id, name, stok, stok_minimum, satuan
		FROM products
		WHERE aktif = true AND stok <= stok_minimum
		ORDER BY stok ASC, name ASC
		LIMIT 10`,
	).Scan(&lowStockRows).Error; err != nil {
		return nil, err
	}
	for _, row := range lowStockRows {
		result.LowStockProducts = append(result.LowStockProducts, domain.LowStockProduct{
			ProductID:   row.ID,
			Name:        row.Name,
			Stok:        row.Stok,
			StokMinimum: row.StokMinimum,
			Satuan:      row.Satuan,
		})
	}

	return result, nil
}
