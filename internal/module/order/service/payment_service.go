package service

import (
	"bytes"
	"context"
	catalogProvider "jaga-warung-go/internal/module/catalog/provider"
	inventoryProvider "jaga-warung-go/internal/module/inventory/provider"
	"jaga-warung-go/internal/module/order/domain"
	"jaga-warung-go/internal/shared/database"
	"log/slog"
	"sort"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type PaymentService struct {
	orderRepo          domain.OrderRepository
	paymentRepo        domain.PaymentRepository
	productProvider    catalogProvider.ProductProvider
	adjustmentProvider inventoryProvider.AdjustmentProvider
	db                 *gorm.DB
}

const (
	adjustmentReasonOrderPrefix = "Penjualan order "
	adjustmentReferenceType     = "order"
)

func NewPaymentService(
	orderRepo domain.OrderRepository,
	paymentRepo domain.PaymentRepository,
	productProvider catalogProvider.ProductProvider,
	adjustmentProvider inventoryProvider.AdjustmentProvider,
	db *gorm.DB,
) *PaymentService {
	return &PaymentService{
		orderRepo:          orderRepo,
		paymentRepo:        paymentRepo,
		productProvider:    productProvider,
		adjustmentProvider: adjustmentProvider,
		db:                 db,
	}
}

func (s *PaymentService) CreatePayment(ctx context.Context, orderID uuid.UUID, method domain.PaymentMethod) (*domain.Payment, *domain.Order, error) {
	var payment *domain.Payment
	var result *domain.Order

	err := database.WithTx(ctx, s.db, func(txCtx context.Context) error {
		order, err := s.orderRepo.FindByIDForUpdate(txCtx, orderID)
		if err != nil {
			return err
		}
		if !order.IsDraft() {
			return domain.ErrOrderNotDraft
		}
		if len(order.Items) == 0 {
			return domain.ErrOrderItemsEmpty
		}
		if order.Total <= 0 {
			return domain.ErrOrderInvalidTotal
		}
		if !method.IsValid() {
			return domain.ErrPaymentInvalidMethod
		}

		// Pass 1: kumpulkan product ID unik (pure CPU)
		productIDs := make([]uuid.UUID, 0, len(order.Items))
		seen := make(map[uuid.UUID]struct{}, len(order.Items))
		for _, item := range order.Items {
			if _, ok := seen[item.ProductID]; !ok {
				seen[item.ProductID] = struct{}{}
				productIDs = append(productIDs, item.ProductID)
			}
		}

		// Pass 2: 1 batch query — lock ditahan cuma 1 RTT
		products, err := s.productProvider.GetProducts(txCtx, productIDs)
		if err != nil {
			return err
		}

		// Pass 3: validasi (pure CPU)
		for _, item := range order.Items {
			p, ok := products[item.ProductID]
			if !ok {
				return domain.ErrOrderInvalidProduct
			}
			if !p.Aktif {
				return domain.ErrOrderProductInactive
			}
			if p.Stok < item.Jumlah {
				return domain.ErrOrderInsufficientStock
			}
		}

		payment = &domain.Payment{
			OrderID: order.ID,
			Metode:  method,
			Status:  domain.PaymentStatusPending,
			Jumlah:  order.Total,
		}
		if err := s.paymentRepo.Create(txCtx, payment); err != nil {
			return err
		}

		if err := s.orderRepo.UpdateStatus(txCtx, order.ID, domain.OrderStatusPendingPayment, nil); err != nil {
			return err
		}
		order.Status = domain.OrderStatusPendingPayment

		result = order
		return nil
	})
	if err != nil {
		return nil, nil, err
	}

	return payment, result, nil
}

func (s *PaymentService) CompletePayment(ctx context.Context, paymentID uuid.UUID) (*domain.Payment, *domain.Order, error) {
	var (
		paymentResult *domain.Payment
		orderResult   *domain.Order
		paidAt        time.Time
	)

	err := database.WithTx(ctx, s.db, func(txCtx context.Context) error {
		// ── Pass 0: lock + baca state ────────────────────────────────
		payment, err := s.paymentRepo.FindByIDForUpdate(txCtx, paymentID)
		if err != nil {
			return err
		}
		order, err := s.orderRepo.FindByIDForUpdate(txCtx, payment.OrderID)
		if err != nil {
			return err
		}

		// ── Idempotent: sudah paid → return sukses tanpa side-effect ──
		if payment.Status == domain.PaymentStatusPaid {
			if order.Status != domain.OrderStatusPaid {
				slog.WarnContext(txCtx,
					"inconsistent state: payment paid but order not paid",
					slog.String("payment_id", payment.ID.String()),
					slog.String("order_id", order.ID.String()),
					slog.String("order_status", string(order.Status)),
				)
			}
			paymentResult = payment
			orderResult = order
			return nil
		}

		// ── Pass 1: validasi state (fail-fast, sebelum sentuh provider) ─
		if payment.Status != domain.PaymentStatusPending {
			return domain.ErrPaymentNotPending
		}
		if order.Status != domain.OrderStatusPendingPayment {
			return domain.ErrOrderNotPendingPay
		}

		if len(order.Items) == 0 {
			return domain.ErrOrderItemsEmpty
		}

		// ── Pass 2: siapkan batch adjustment (pure CPU, sort deadlock-safe) ─
		adjustments := buildOrderAdjustments(order)

		// ── Pass 3: 1 batch call — lock + decrement stok + insert adjustment ─
		if err := s.adjustmentProvider.CreateAdjustments(txCtx, adjustments); err != nil {
			return err
		}

		// ── Pass 4: update status payment + order ─────────────────────
		paidAt = time.Now().UTC()
		if err := s.paymentRepo.UpdateStatus(txCtx, payment.ID, domain.PaymentStatusPaid, &paidAt, nil); err != nil {
			return err
		}
		if err := s.orderRepo.UpdateStatus(txCtx, order.ID, domain.OrderStatusPaid, &paidAt); err != nil {
			return err
		}

		payment.Status = domain.PaymentStatusPaid
		payment.PaidAt = &paidAt
		order.Status = domain.OrderStatusPaid
		order.PaidAt = &paidAt

		paymentResult = payment
		orderResult = order
		return nil
	})
	if err != nil {
		return nil, nil, err
	}

	return paymentResult, orderResult, nil
}

func buildOrderAdjustments(order *domain.Order) []inventoryProvider.AdjustmentInput {
	items := make([]domain.OrderItem, len(order.Items))
	copy(items, order.Items)
	sort.Slice(items, func(i, j int) bool {
		return bytes.Compare(items[i].ProductID[:], items[j].ProductID[:]) < 0
	})

	refID := order.ID
	reason := adjustmentReasonOrderPrefix + order.ID.String()
	out := make([]inventoryProvider.AdjustmentInput, 0, len(items))
	for _, item := range items {
		out = append(out, inventoryProvider.AdjustmentInput{
			ProductID:     item.ProductID,
			Jumlah:        item.Jumlah,
			Jenis:         inventoryProvider.AdjustmentTypeOut,
			Alasan:        reason,
			ReferenceType: adjustmentReferenceType,
			ReferenceID:   &refID,
		})
	}
	return out
}

func (s *PaymentService) CancelPayment(ctx context.Context, paymentID uuid.UUID) (*domain.Payment, *domain.Order, error) {
	var paymentResult *domain.Payment
	var orderResult *domain.Order

	err := database.WithTx(ctx, s.db, func(txCtx context.Context) error {
		payment, err := s.paymentRepo.FindByIDForUpdate(txCtx, paymentID)
		if err != nil {
			return err
		}

		order, err := s.orderRepo.FindByIDForUpdate(txCtx, payment.OrderID)
		if err != nil {
			return err
		}

		if payment.Status == domain.PaymentStatusCancelled {
			paymentResult = payment
			orderResult = order
			return nil
		}
		if payment.Status != domain.PaymentStatusPending {
			return domain.ErrPaymentNotPending
		}

		reason := domain.PaymentReasonUserCancelled
		if err := s.paymentRepo.UpdateStatus(txCtx, payment.ID, domain.PaymentStatusCancelled, nil, &reason); err != nil {
			return err
		}
		payment.Status = domain.PaymentStatusCancelled
		payment.Reason = &reason

		if order.Status == domain.OrderStatusPendingPayment {
			if err := s.orderRepo.UpdateStatus(txCtx, order.ID, domain.OrderStatusDraft, nil); err != nil {
				return err
			}
			order.Status = domain.OrderStatusDraft
		}

		paymentResult = payment
		orderResult = order
		return nil
	})
	if err != nil {
		return nil, nil, err
	}

	return paymentResult, orderResult, nil
}

func (s *PaymentService) GetPayment(ctx context.Context, paymentID uuid.UUID) (*domain.Payment, error) {
	return s.paymentRepo.FindByID(ctx, paymentID)
}
