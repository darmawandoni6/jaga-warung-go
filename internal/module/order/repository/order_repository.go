package repository

import (
	"context"
	"errors"
	"jaga-warung-go/internal/module/order/domain"
	"jaga-warung-go/internal/shared/database"
	"strings"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

var (
	_           domain.OrderRepository = (*orderRepository)(nil)
	likeEscaper                        = strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`)
)

type orderRepository struct {
	db *gorm.DB
}

func NewOrderRepository(db *gorm.DB) domain.OrderRepository {
	return &orderRepository{db: db}
}

func (r *orderRepository) Create(ctx context.Context, order *domain.Order) error {
	db := database.FromContext(ctx, r.db)

	model := &domain.OrderModel{}
	model.FromDomain(order)
	if err := db.Create(model).Error; err != nil {
		return err
	}
	model.ToDomain(order)

	if len(order.Items) == 0 {
		return nil
	}

	itemModels := make([]domain.OrderItemModel, len(order.Items))
	for i := range order.Items {
		itemModels[i].FromDomain(&order.Items[i], order.ID)
	}
	if err := db.Create(&itemModels).Error; err != nil {
		return err
	}
	for i := range itemModels {
		itemModels[i].ToDomain(&order.Items[i])
	}

	return nil
}

func (r *orderRepository) FindByID(ctx context.Context, id uuid.UUID) (*domain.Order, error) {
	var model domain.OrderModel
	if err := database.FromContext(ctx, r.db).First(&model, "id = ?", id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, domain.ErrOrderNotFound
		}
		return nil, err
	}

	order := &domain.Order{}
	model.ToDomain(order)

	items, err := r.findItems(ctx, id)
	if err != nil {
		return nil, err
	}
	order.Items = items

	return order, nil
}

func (r *orderRepository) FindByIDForUpdate(ctx context.Context, id uuid.UUID) (*domain.Order, error) {
	db := database.FromContext(ctx, r.db)

	var model domain.OrderModel
	if err := db.Clauses(clause.Locking{Strength: "UPDATE"}).First(&model, "id = ?", id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, domain.ErrOrderNotFound
		}
		return nil, err
	}

	order := &domain.Order{}
	model.ToDomain(order)

	items, err := r.findItems(ctx, id)
	if err != nil {
		return nil, err
	}
	order.Items = items

	return order, nil
}

func (r *orderRepository) FindAll(ctx context.Context, filter domain.OrderFilter) ([]domain.Order, int64, error) {
	db := database.FromContext(ctx, r.db)
	query := db.Model(&domain.OrderModel{})
	if filter.Status != nil {
		query = query.Where("status = ?", *filter.Status)
	}
	if filter.Search != "" {
		pattern := "%" + likeEscaper.Replace(filter.Search) + "%"
		query = query.Where("(customer_name ILIKE ? OR customer_phone ILIKE ?)", pattern, pattern)
	}

	var total int64
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	var models []domain.OrderModel
	if err := query.
		Order("created_at DESC").
		Offset((filter.Page - 1) * filter.PerPage).
		Limit(filter.PerPage).
		Find(&models).Error; err != nil {
		return nil, 0, err
	}

	orders := make([]domain.Order, len(models))
	ids := make([]uuid.UUID, len(models))
	for i := range models {
		models[i].ToDomain(&orders[i])
		ids[i] = models[i].ID
	}
	if len(ids) == 0 {
		return orders, total, nil
	}

	var itemModels []domain.OrderItemModel
	if err := db.Where("order_id IN ?", ids).Order("created_at ASC").Find(&itemModels).Error; err != nil {
		return nil, 0, err
	}

	itemsByOrder := make(map[uuid.UUID][]domain.OrderItem, len(ids))
	for i := range itemModels {
		var item domain.OrderItem
		itemModels[i].ToDomain(&item)
		itemsByOrder[item.OrderID] = append(itemsByOrder[item.OrderID], item)
	}
	for i := range orders {
		orders[i].Items = itemsByOrder[orders[i].ID]
	}

	return orders, total, nil
}

func (r *orderRepository) ReplaceItemsAndTotal(ctx context.Context, order *domain.Order) error {
	db := database.FromContext(ctx, r.db)

	if err := db.Where("order_id = ?", order.ID).Delete(&domain.OrderItemModel{}).Error; err != nil {
		return err
	}

	if len(order.Items) > 0 {
		itemModels := make([]domain.OrderItemModel, len(order.Items))
		for i := range order.Items {
			itemModels[i].FromDomain(&order.Items[i], order.ID)
		}
		if err := db.Create(&itemModels).Error; err != nil {
			return err
		}
		for i := range itemModels {
			itemModels[i].ToDomain(&order.Items[i])
		}
	}

	res := db.Model(&domain.OrderModel{}).Where("id = ?", order.ID).Updates(map[string]any{
		"total":          order.Total,
		"discount_type":  order.DiscountType,
		"discount_value": order.DiscountValue,
		"customer_name":  order.CustomerName,
		"customer_phone": order.CustomerPhone,
	})
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return domain.ErrOrderNotFound
	}

	return nil
}

func (r *orderRepository) RemoveItemsAndTotal(ctx context.Context, orderID uuid.UUID, itemIDs []uuid.UUID, total float64) error {
	db := database.FromContext(ctx, r.db)

	if len(itemIDs) > 0 {
		if err := db.Where("order_id = ? AND id IN ?", orderID, itemIDs).Delete(&domain.OrderItemModel{}).Error; err != nil {
			return err
		}
	}

	res := db.Model(&domain.OrderModel{}).Where("id = ?", orderID).Update("total", total)
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return domain.ErrOrderNotFound
	}

	return nil
}

func (r *orderRepository) UpdateStatus(ctx context.Context, id uuid.UUID, status domain.OrderStatus, paidAt *time.Time) error {
	res := database.FromContext(ctx, r.db).
		Model(&domain.OrderModel{}).
		Where("id = ?", id).
		Updates(map[string]any{
			"status":  status,
			"paid_at": paidAt,
		})
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return domain.ErrOrderNotFound
	}

	return nil
}

func (r *orderRepository) findItems(ctx context.Context, orderID uuid.UUID) ([]domain.OrderItem, error) {
	var models []domain.OrderItemModel
	if err := database.FromContext(ctx, r.db).
		Where("order_id = ?", orderID).
		Order("created_at ASC").
		Find(&models).Error; err != nil {
		return nil, err
	}

	items := make([]domain.OrderItem, len(models))
	for i := range models {
		models[i].ToDomain(&items[i])
	}

	return items, nil
}
