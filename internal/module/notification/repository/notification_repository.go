package repository

import (
	"context"
	"jaga-warung-go/internal/module/notification/domain"
	"jaga-warung-go/internal/shared/database"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

var _ domain.Repository = (*notificationRepository)(nil)

type notificationRepository struct {
	db *gorm.DB
}

func NewRepository(db *gorm.DB) domain.Repository {
	return &notificationRepository{db: db}
}

func (r *notificationRepository) FindLowStockProducts(ctx context.Context, limit int) ([]domain.LowStockProduct, error) {
	var rows []struct {
		ProductID   uuid.UUID
		Name        string
		Stok        int
		StokMinimum int
		Satuan      string
	}
	if err := database.FromContext(ctx, r.db).
		Raw(`
			SELECT id AS product_id, name, stok, stok_minimum, satuan
			FROM products
			WHERE aktif = true AND stok <= stok_minimum
			ORDER BY stok ASC, name ASC
			LIMIT ?`, limit).
		Scan(&rows).Error; err != nil {
		return nil, err
	}

	products := make([]domain.LowStockProduct, len(rows))
	for i, row := range rows {
		products[i] = domain.LowStockProduct{
			ProductID:   row.ProductID,
			Name:        row.Name,
			Stok:        row.Stok,
			StokMinimum: row.StokMinimum,
			Satuan:      row.Satuan,
		}
	}
	return products, nil
}

func (r *notificationRepository) FindOverdueDebts(ctx context.Context, userPhone, today string, limit int) ([]domain.OverdueDebt, error) {
	var rows []struct {
		DebtID          uuid.UUID
		CustomerName    string
		RemainingAmount float64
		DueDate         time.Time
	}
	if err := database.FromContext(ctx, r.db).
		Raw(`
			SELECT id AS debt_id, customer_name, remaining_amount, due_date
			FROM debts
			WHERE user_phone = ?
			  AND status = 'active'
			  AND due_date < CAST(? AS date)
			ORDER BY due_date ASC, customer_name ASC
			LIMIT ?`, userPhone, today, limit).
		Scan(&rows).Error; err != nil {
		return nil, err
	}

	debts := make([]domain.OverdueDebt, len(rows))
	for i, row := range rows {
		debts[i] = domain.OverdueDebt{
			DebtID:          row.DebtID,
			CustomerName:    row.CustomerName,
			RemainingAmount: row.RemainingAmount,
			DueDate:         row.DueDate,
		}
	}
	return debts, nil
}

func (r *notificationRepository) FindPendingPayments(ctx context.Context, userPhone string, limit int) ([]domain.PendingPayment, error) {
	var rows []struct {
		PaymentID uuid.UUID
		OrderID   uuid.UUID
		Metode    string
		Amount    float64
		CreatedAt time.Time
	}
	if err := database.FromContext(ctx, r.db).
		Raw(`
			SELECT p.id AS payment_id, p.order_id, p.metode, p.jumlah AS amount, p.created_at
			FROM payments p
			JOIN orders o ON o.id = p.order_id
			WHERE o.user_phone = ?
			  AND p.status = 'pending'
			ORDER BY p.created_at ASC
			LIMIT ?`, userPhone, limit).
		Scan(&rows).Error; err != nil {
		return nil, err
	}

	payments := make([]domain.PendingPayment, len(rows))
	for i, row := range rows {
		payments[i] = domain.PendingPayment{
			PaymentID: row.PaymentID,
			OrderID:   row.OrderID,
			Metode:    row.Metode,
			Amount:    row.Amount,
			CreatedAt: row.CreatedAt,
		}
	}
	return payments, nil
}
