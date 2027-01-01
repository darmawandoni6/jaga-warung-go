package service

import (
	"context"
	catalogProvider "jaga-warung-go/internal/module/catalog/provider"
	"jaga-warung-go/internal/module/order/domain"
	orderDTO "jaga-warung-go/internal/module/order/dto/order"
	"jaga-warung-go/internal/shared/database"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type OrderService struct {
	repo            domain.OrderRepository
	productProvider catalogProvider.ProductProvider
	db              *gorm.DB
}

func NewOrderService(repo domain.OrderRepository, productProvider catalogProvider.ProductProvider, db *gorm.DB) *OrderService {
	return &OrderService{
		repo:            repo,
		productProvider: productProvider,
		db:              db,
	}
}

func (s *OrderService) buildItems(ctx context.Context, inputs []orderDTO.ItemRequest) ([]domain.OrderItem, error) {
	if len(inputs) == 0 {
		return nil, domain.ErrOrderItemsEmpty
	}

	// Pass 1: validasi murni (tanpa I/O)
	ids := make([]uuid.UUID, 0, len(inputs))
	seen := make(map[uuid.UUID]struct{}, len(inputs))
	for _, in := range inputs {
		if in.ProductID == uuid.Nil {
			return nil, domain.ErrOrderInvalidProduct
		}
		if in.Jumlah <= 0 {
			return nil, domain.ErrOrderInvalidQuantity
		}
		if _, dup := seen[in.ProductID]; dup {
			return nil, domain.ErrDuplicateOrderItem
		}
		seen[in.ProductID] = struct{}{}
		ids = append(ids, in.ProductID)
	}

	// Pass 2: 1 query untuk semua produk
	products, err := s.productProvider.GetProducts(ctx, ids)
	if err != nil {
		return nil, err
	}

	// Pass 3: rakit item
	items := make([]domain.OrderItem, 0, len(inputs))
	for _, in := range inputs {
		p, ok := products[in.ProductID]
		if !ok {
			return nil, domain.ErrOrderInvalidProduct
		}
		if !p.Aktif {
			return nil, domain.ErrOrderProductInactive
		}
		if p.Stok < in.Jumlah {
			return nil, domain.ErrOrderInsufficientStock
		}
		items = append(items, domain.OrderItem{
			ProductID:   p.ID,
			ProductName: p.Name,
			Jumlah:      in.Jumlah,
			HargaSatuan: p.HargaJual,
			HargaModal:  p.HargaModal,
		})
	}
	return items, nil
}

func (s *OrderService) CreateOrder(ctx context.Context, userPhone string, req *orderDTO.CreateRequest) (*domain.Order, error) {
	items, err := s.buildItems(ctx, req.Items)
	if err != nil {
		return nil, err
	}

	order := &domain.Order{
		UserPhone:     userPhone,
		CustomerName:  req.CustomerName,
		CustomerPhone: req.CustomerPhone,
		Status:        domain.OrderStatusDraft,
		Items:         items,
	}
	applyDiscount(order, req.DiscountType, req.DiscountValue)
	if err := order.ValidateDiscount(); err != nil {
		return nil, err
	}
	order.RecalculateTotal()

	err = database.WithTx(ctx, s.db, func(txCtx context.Context) error {
		return s.repo.Create(txCtx, order)
	})
	if err != nil {
		return nil, err
	}

	return order, nil
}

func (s *OrderService) ListOrders(ctx context.Context, req *orderDTO.ListRequest) (orderDTO.ListResponse, error) {
	filter := domain.OrderFilter{
		Page:    req.Page,
		PerPage: req.PerPage,
	}
	if req.Status != nil {
		status := domain.OrderStatus(*req.Status)
		filter.Status = &status
	}
	if req.Search != nil {
		filter.Search = *req.Search
	}

	orders, total, err := s.repo.FindAll(ctx, filter)
	if err != nil {
		return orderDTO.ListResponse{}, err
	}

	return orderDTO.ToListResponse(orders, total, req.Page, req.PerPage), nil
}

func applyDiscount(order *domain.Order, discountType *string, discountValue *float64) {
	order.DiscountType = domain.DiscountTypeNominal
	order.DiscountValue = 0
	if discountType != nil && *discountType != "" {
		order.DiscountType = domain.DiscountType(*discountType)
	}
	if discountValue != nil {
		order.DiscountValue = *discountValue
	}
}

func (s *OrderService) GetOrder(ctx context.Context, id uuid.UUID) (*domain.Order, error) {
	return s.repo.FindByID(ctx, id)
}

func (s *OrderService) UpdateOrder(ctx context.Context, id uuid.UUID, req *orderDTO.UpdateRequest) (*domain.Order, error) {
	var result *domain.Order

	err := database.WithTx(ctx, s.db, func(txCtx context.Context) error {
		order, err := s.repo.FindByIDForUpdate(txCtx, id)
		if err != nil {
			return err
		}
		if !order.IsDraft() {
			return domain.ErrOrderNotDraft
		}

		items, err := s.buildItems(txCtx, req.Items)
		if err != nil {
			return err
		}

		order.Items = items
		order.CustomerName = req.CustomerName
		order.CustomerPhone = req.CustomerPhone
		applyDiscount(order, req.DiscountType, req.DiscountValue)
		if err := order.ValidateDiscount(); err != nil {
			return err
		}
		order.RecalculateTotal()
		if err := s.repo.ReplaceItemsAndTotal(txCtx, order); err != nil {
			return err
		}

		result = order
		return nil
	})
	if err != nil {
		return nil, err
	}

	return result, nil
}

func (s *OrderService) ValidateOrder(ctx context.Context, id uuid.UUID) (*domain.Order, []domain.RemovedOrderItem, error) {
	var result *domain.Order
	var removed []domain.RemovedOrderItem

	err := database.WithTx(ctx, s.db, func(txCtx context.Context) error {
		order, err := s.repo.FindByIDForUpdate(txCtx, id)
		if err != nil {
			return err
		}

		if !order.IsDraft() {
			result = order
			return nil
		}

		removed = make([]domain.RemovedOrderItem, 0)
		remaining := make([]domain.OrderItem, 0, len(order.Items))

		if len(order.Items) == 0 {
			result = order
			return nil
		}

		// Pass 1: kumpulkan product ID unik (pure CPU, tanpa I/O)
		productIDs := make([]uuid.UUID, 0, len(order.Items))
		seen := make(map[uuid.UUID]struct{}, len(order.Items))
		for _, item := range order.Items {
			if _, ok := seen[item.ProductID]; !ok {
				seen[item.ProductID] = struct{}{}
				productIDs = append(productIDs, item.ProductID)
			}
		}

		// Pass 2: 1 query batch — lock ditahan cuma selama 1 round-trip
		products, err := s.productProvider.GetProducts(txCtx, productIDs)
		if err != nil {
			return err
		}

		// Pass 3: klasifikasi (pure CPU)
		invalidIDs := make([]uuid.UUID, 0)
		for _, item := range order.Items {
			p, ok := products[item.ProductID]
			if !ok {
				removed = append(removed, domain.RemovedOrderItem{
					ProductID: item.ProductID,
					Name:      item.ProductName,
					Jumlah:    item.Jumlah,
					Alasan:    domain.RemovedReasonProductNotFound,
				})
				invalidIDs = append(invalidIDs, item.ID)
				continue
			}
			if !p.Aktif {
				removed = append(removed, domain.RemovedOrderItem{
					ProductID:    item.ProductID,
					Name:         item.ProductName,
					Jumlah:       item.Jumlah,
					StokTersedia: p.Stok,
					Alasan:       domain.RemovedReasonProductInactive,
				})
				invalidIDs = append(invalidIDs, item.ID)
				continue
			}
			if p.Stok < item.Jumlah {
				removed = append(removed, domain.RemovedOrderItem{
					ProductID:    item.ProductID,
					Name:         item.ProductName,
					Jumlah:       item.Jumlah,
					StokTersedia: p.Stok,
					Alasan:       domain.RemovedReasonInsufficientStock,
				})
				invalidIDs = append(invalidIDs, item.ID)
				continue
			}
			remaining = append(remaining, item)
		}

		if len(invalidIDs) > 0 {
			order.Items = remaining
			order.RecalculateTotal()
			if err := s.repo.RemoveItemsAndTotal(txCtx, order.ID, invalidIDs, order.Total); err != nil {
				return err
			}
		}

		result = order
		return nil
	})
	if err != nil {
		return nil, nil, err
	}

	if removed == nil {
		removed = make([]domain.RemovedOrderItem, 0)
	}

	return result, removed, nil
}
