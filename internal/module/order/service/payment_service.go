package service

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	catalogProvider "jaga-warung-go/internal/module/catalog/provider"
	inventoryProvider "jaga-warung-go/internal/module/inventory/provider"
	"jaga-warung-go/internal/module/order/domain"
	paymentDTO "jaga-warung-go/internal/module/order/dto/payment"
	gatewayProvider "jaga-warung-go/internal/module/payment-gateway/provider"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/database"
	appLogger "jaga-warung-go/internal/shared/logger"
	"log/slog"
	"math"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type PaymentService struct {
	orderRepo          domain.OrderRepository
	paymentRepo        domain.PaymentRepository
	productProvider    catalogProvider.ProductProvider
	adjustmentProvider inventoryProvider.AdjustmentProvider
	gateways           gatewayProvider.Registry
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
	gateways gatewayProvider.Registry,
	db *gorm.DB,
) *PaymentService {
	return &PaymentService{
		orderRepo:          orderRepo,
		paymentRepo:        paymentRepo,
		productProvider:    productProvider,
		adjustmentProvider: adjustmentProvider,
		gateways:           gateways,
		db:                 db,
	}
}

func (s *PaymentService) CreatePayment(ctx context.Context, orderID uuid.UUID, method domain.PaymentMethod, requestedGateway string) (*domain.Payment, *domain.Order, error) {
	var gateway gatewayProvider.PaymentGateway
	if method == domain.PaymentMethodQRIS {
		var err error
		if requestedGateway == "" {
			gateway, err = s.gateways.Default()
		} else {
			gateway, err = s.gateways.Get(requestedGateway)
		}
		if err != nil {
			if errors.Is(err, gatewayProvider.ErrGatewayNotFound) {
				return nil, nil, domain.ErrPaymentGatewayUnavailable
			}
			return nil, nil, err
		}
	}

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
		if method == domain.PaymentMethodQRIS && math.Abs(order.Total-math.Round(order.Total)) > 1e-6 {
			return domain.ErrPaymentQRISAmountMustBeInteger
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
		if gateway != nil {
			name := gateway.Name()
			payment.GatewayProvider = &name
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

	if method != domain.PaymentMethodQRIS {
		return payment, result, nil
	}

	charge, err := gateway.CreateQRIS(ctx, gatewayProvider.QRISChargeInput{
		OrderID:       payment.ID.String(),
		Amount:        int64(math.Round(payment.Jumlah)),
		CustomerName:  derefString(result.CustomerName),
		CustomerPhone: derefString(result.CustomerPhone),
	})
	if err != nil {
		if _, _, failErr := s.transitionPendingToTerminal(
			context.WithoutCancel(ctx),
			payment.ID,
			domain.PaymentStatusFailed,
			domain.PaymentReasonGatewayChargeFail,
			"",
			true,
		); failErr != nil {
			appLogger.Error(ctx, failErr, slog.String("payment_id", payment.ID.String()))
		}
		return nil, nil, apperr.Wrap(apperr.CodeInternal, "gagal membuat pembayaran QRIS", err)
	}

	persistCtx := context.WithoutCancel(ctx)
	err = database.WithTx(persistCtx, s.db, func(txCtx context.Context) error {
		current, err := s.paymentRepo.FindByIDForUpdate(txCtx, payment.ID)
		if err != nil {
			return err
		}
		if current.Status != domain.PaymentStatusPending {
			return domain.ErrPaymentNotPending
		}

		if err := s.paymentRepo.UpdateGatewayCharge(txCtx, payment.ID, domain.PaymentGatewayCharge{
			TransactionID: charge.TransactionID,
			Status:        charge.Status,
			QRString:      charge.QRString,
			QRImageURL:    charge.QRImageURL,
			ExpiresAt:     charge.ExpiresAt,
		}); err != nil {
			return err
		}

		payment.GatewayTransactionID = optionalString(charge.TransactionID)
		payment.GatewayStatus = optionalString(charge.Status)
		payment.QRString = optionalString(charge.QRString)
		payment.QRImageURL = optionalString(charge.QRImageURL)
		payment.ExpiresAt = charge.ExpiresAt
		return nil
	})
	if err != nil {
		return nil, nil, apperr.Wrap(apperr.CodeInternal, "gagal menyimpan pembayaran QRIS", err)
	}

	return payment, result, nil
}

func (s *PaymentService) CompletePayment(ctx context.Context, paymentID uuid.UUID) (*domain.Payment, *domain.Order, error) {
	return s.completePayment(ctx, paymentID, domain.PaymentMethodCash, nil)
}

func (s *PaymentService) completePayment(ctx context.Context, paymentID uuid.UUID, expectedMethod domain.PaymentMethod, gatewayStatus *string) (*domain.Payment, *domain.Order, error) {
	var (
		paymentResult *domain.Payment
		orderResult   *domain.Order
	)

	err := database.WithTx(ctx, s.db, func(txCtx context.Context) error {
		var err error
		paymentResult, orderResult, err = s.completePaymentInTx(txCtx, paymentID, expectedMethod, gatewayStatus)
		return err
	})
	if err != nil {
		return nil, nil, err
	}

	return paymentResult, orderResult, nil
}

func (s *PaymentService) completePaymentInTx(txCtx context.Context, paymentID uuid.UUID, expectedMethod domain.PaymentMethod, gatewayStatus *string) (*domain.Payment, *domain.Order, error) {
	// ── Pass 0: lock + baca state ────────────────────────────────
	payment, err := s.paymentRepo.FindByIDForUpdate(txCtx, paymentID)
	if err != nil {
		return nil, nil, err
	}
	if payment.Metode != expectedMethod {
		if expectedMethod == domain.PaymentMethodCash && payment.Metode == domain.PaymentMethodQRIS {
			return nil, nil, domain.ErrPaymentManualCompleteCashOnly
		}
		return nil, nil, domain.ErrPaymentInvalidMethod
	}

	order, err := s.orderRepo.FindByIDForUpdate(txCtx, payment.OrderID)
	if err != nil {
		return nil, nil, err
	}

	// ── Idempotent: sudah paid → return sukses tanpa side-effect ──
	if payment.Status == domain.PaymentStatusPaid {
		if order.Status != domain.OrderStatusPaid {
			appLogger.Warn(txCtx,
				"inconsistent state: payment paid but order not paid",
				slog.String("payment_id", payment.ID.String()),
				slog.String("order_id", order.ID.String()),
				slog.String("order_status", string(order.Status)),
			)
		}
		return payment, order, nil
	}

	// ── Pass 1: validasi state (fail-fast, sebelum sentuh provider) ─
	if payment.Status != domain.PaymentStatusPending {
		return nil, nil, domain.ErrPaymentNotPending
	}
	if order.Status != domain.OrderStatusPendingPayment {
		return nil, nil, domain.ErrOrderNotPendingPay
	}
	if len(order.Items) == 0 {
		return nil, nil, domain.ErrOrderItemsEmpty
	}

	// ── Pass 2: siapkan batch adjustment (pure CPU, sort deadlock-safe) ─
	adjustments := buildOrderAdjustments(order)

	// ── Pass 3: 1 batch call — lock + decrement stok + insert adjustment ─
	if err := s.adjustmentProvider.CreateAdjustments(txCtx, adjustments); err != nil {
		return nil, nil, err
	}

	// ── Pass 4: update status payment + order ─────────────────────
	paidAt := time.Now().UTC()
	if err := s.paymentRepo.UpdateStatus(txCtx, payment.ID, domain.PaymentStatusPaid, &paidAt, nil); err != nil {
		return nil, nil, err
	}
	if gatewayStatus != nil {
		if err := s.paymentRepo.UpdateGatewayStatus(txCtx, payment.ID, *gatewayStatus); err != nil {
			return nil, nil, err
		}
		payment.GatewayStatus = optionalString(*gatewayStatus)
	}
	if err := s.orderRepo.UpdateStatus(txCtx, order.ID, domain.OrderStatusPaid, &paidAt); err != nil {
		return nil, nil, err
	}

	payment.Status = domain.PaymentStatusPaid
	payment.PaidAt = &paidAt
	order.Status = domain.OrderStatusPaid
	order.PaidAt = &paidAt

	return payment, order, nil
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
	payment, err := s.paymentRepo.FindByID(ctx, paymentID)
	if err != nil {
		return nil, nil, err
	}
	if payment.Status == domain.PaymentStatusCancelled {
		order, err := s.orderRepo.FindByID(ctx, payment.OrderID)
		if err != nil {
			return nil, nil, err
		}
		return payment, order, nil
	}
	if payment.Status != domain.PaymentStatusPending {
		return nil, nil, domain.ErrPaymentNotPending
	}

	if payment.Metode == domain.PaymentMethodCash {
		return s.transitionPendingToTerminal(
			ctx,
			payment.ID,
			domain.PaymentStatusCancelled,
			domain.PaymentReasonUserCancelled,
			"",
			true,
		)
	}
	if payment.Metode != domain.PaymentMethodQRIS || payment.GatewayProvider == nil {
		return nil, nil, domain.ErrPaymentInvalidMethod
	}

	gateway, err := s.gateways.Get(*payment.GatewayProvider)
	if err != nil {
		return nil, nil, domain.ErrPaymentGatewayUnavailable
	}

	status, err := gateway.GetStatus(ctx, payment.ID.String())
	if err != nil {
		return nil, nil, apperr.Internal(err)
	}
	if err := validateGatewayStatus(payment, gateway.Name(), status); err != nil {
		return nil, nil, err
	}

	rawStatus := normalizeGatewayStatus(status.TransactionStatus)
	if rawStatus != "pending" && rawStatus != "deny" {
		return s.applyGatewayStatus(ctx, payment, gateway, status)
	}

	if err := gateway.Cancel(ctx, payment.ID.String()); err != nil {
		latest, statusErr := gateway.GetStatus(ctx, payment.ID.String())
		if statusErr == nil && latest != nil {
			latestStatus := normalizeGatewayStatus(latest.TransactionStatus)
			if latestStatus != "pending" && latestStatus != "deny" {
				if p, o, applyErr := s.applyGatewayStatus(ctx, payment, gateway, latest); applyErr == nil {
					return p, o, nil
				}
			}
		}
		return nil, nil, apperr.Internal(err)
	}

	return s.transitionPendingToTerminal(
		ctx,
		payment.ID,
		domain.PaymentStatusCancelled,
		domain.PaymentReasonUserCancelled,
		"cancel",
		true,
	)
}

func (s *PaymentService) SyncPayment(ctx context.Context, paymentID uuid.UUID) (*domain.Payment, *domain.Order, error) {
	payment, err := s.paymentRepo.FindByID(ctx, paymentID)
	if err != nil {
		return nil, nil, err
	}
	if payment.Metode != domain.PaymentMethodQRIS {
		return nil, nil, domain.ErrPaymentNotQRIS
	}
	if payment.GatewayProvider == nil {
		return nil, nil, domain.ErrPaymentGatewayUnavailable
	}

	gateway, err := s.gateways.Get(*payment.GatewayProvider)
	if err != nil {
		return nil, nil, domain.ErrPaymentGatewayUnavailable
	}

	status, err := gateway.GetStatus(ctx, payment.ID.String())
	if err != nil {
		return nil, nil, apperr.Internal(err)
	}
	return s.applyGatewayStatus(ctx, payment, gateway, status)
}

func (s *PaymentService) HandleGatewayNotification(ctx context.Context, providerName string, payload []byte) error {
	gateway, err := s.gateways.Get(providerName)
	if err != nil {
		return err
	}

	notification, err := gateway.VerifyNotification(payload)
	if err != nil {
		return err
	}
	paymentID, err := uuid.Parse(notification.OrderID)
	if err != nil {
		appLogger.Warn(ctx, "ignoring gateway notification for non-payment order_id",
			slog.String("gateway", gateway.Name()),
			slog.String("order_id", notification.OrderID),
		)
		return nil
	}

	payment, err := s.paymentRepo.FindByID(ctx, paymentID)
	if err != nil {
		if errors.Is(err, domain.ErrPaymentNotFound) {
			appLogger.Warn(ctx, "ignoring gateway notification for unknown payment",
				slog.String("gateway", gateway.Name()),
				slog.String("payment_id", paymentID.String()),
			)
			return nil
		}
		return err
	}

	status, err := gateway.GetStatus(ctx, payment.ID.String())
	if err != nil {
		return err
	}
	_, _, err = s.applyGatewayStatus(ctx, payment, gateway, status)
	return err
}

func (s *PaymentService) applyGatewayStatus(ctx context.Context, payment *domain.Payment, gateway gatewayProvider.PaymentGateway, status *gatewayProvider.GatewayStatus) (*domain.Payment, *domain.Order, error) {
	if err := validateGatewayStatus(payment, gateway.Name(), status); err != nil {
		return nil, nil, err
	}

	rawStatus := normalizeGatewayStatus(status.TransactionStatus)
	switch rawStatus {
	case "settlement", "capture":
		return s.completePayment(ctx, payment.ID, domain.PaymentMethodQRIS, &rawStatus)
	case "pending":
		return s.markGatewayPending(ctx, payment.ID, rawStatus)
	case "deny":
		appLogger.Warn(ctx, "gateway payment denied, keep pending",
			slog.String("payment_id", payment.ID.String()),
			slog.String("gateway", gateway.Name()),
		)
		return s.markGatewayPending(ctx, payment.ID, rawStatus)
	case "expire", "expired":
		return s.transitionPendingToTerminal(
			ctx,
			payment.ID,
			domain.PaymentStatusExpired,
			gateway.Name()+"_expired",
			rawStatus,
			false,
		)
	case "cancel":
		return s.transitionPendingToTerminal(
			ctx,
			payment.ID,
			domain.PaymentStatusCancelled,
			gateway.Name()+"_cancelled",
			rawStatus,
			false,
		)
	case "failure":
		return s.transitionPendingToTerminal(
			ctx,
			payment.ID,
			domain.PaymentStatusFailed,
			gateway.Name()+"_failure",
			rawStatus,
			false,
		)
	case "refund":
		appLogger.Warn(ctx, "gateway refund status ignored",
			slog.String("payment_id", payment.ID.String()),
			slog.String("gateway", gateway.Name()),
		)
		order, err := s.orderRepo.FindByID(ctx, payment.OrderID)
		return payment, order, err
	default:
		appLogger.Warn(ctx, "unknown gateway status ignored",
			slog.String("payment_id", payment.ID.String()),
			slog.String("gateway", gateway.Name()),
			slog.String("status", status.TransactionStatus),
		)
		order, err := s.orderRepo.FindByID(ctx, payment.OrderID)
		return payment, order, err
	}
}

func (s *PaymentService) markGatewayPending(ctx context.Context, paymentID uuid.UUID, gatewayStatus string) (*domain.Payment, *domain.Order, error) {
	var paymentResult *domain.Payment
	var orderResult *domain.Order

	err := database.WithTx(ctx, s.db, func(txCtx context.Context) error {
		payment, err := s.paymentRepo.FindByIDForUpdate(txCtx, paymentID)
		if err != nil {
			return err
		}
		if payment.Status == domain.PaymentStatusPending {
			if err := s.paymentRepo.UpdateGatewayStatus(txCtx, payment.ID, gatewayStatus); err != nil {
				return err
			}
			payment.GatewayStatus = optionalString(gatewayStatus)
		}
		order, err := s.orderRepo.FindByID(txCtx, payment.OrderID)
		if err != nil {
			return err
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

func (s *PaymentService) transitionPendingToTerminal(ctx context.Context, paymentID uuid.UUID, localStatus domain.PaymentStatus, reason string, gatewayStatus string, strict bool) (*domain.Payment, *domain.Order, error) {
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

		if payment.Status == localStatus {
			paymentResult = payment
			orderResult = order
			return nil
		}
		if payment.Status != domain.PaymentStatusPending {
			if strict {
				return domain.ErrPaymentNotPending
			}
			appLogger.Warn(txCtx, "ignore gateway transition on terminal payment",
				slog.String("payment_id", payment.ID.String()),
				slog.String("payment_status", string(payment.Status)),
				slog.String("gateway_status", gatewayStatus),
			)
			paymentResult = payment
			orderResult = order
			return nil
		}

		reasonValue := reason
		if err := s.paymentRepo.UpdateStatus(txCtx, payment.ID, localStatus, nil, &reasonValue); err != nil {
			return err
		}
		payment.Status = localStatus
		payment.Reason = &reasonValue

		if gatewayStatus != "" {
			if err := s.paymentRepo.UpdateGatewayStatus(txCtx, payment.ID, gatewayStatus); err != nil {
				return err
			}
			payment.GatewayStatus = optionalString(gatewayStatus)
		}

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

func validateGatewayStatus(payment *domain.Payment, gatewayName string, status *gatewayProvider.GatewayStatus) error {
	if status == nil {
		return fmt.Errorf("%w: status kosong", gatewayProvider.ErrInvalidNotification)
	}
	if payment.Metode != domain.PaymentMethodQRIS {
		return fmt.Errorf("%w: payment bukan qris", gatewayProvider.ErrInvalidNotification)
	}
	if payment.GatewayProvider == nil || !strings.EqualFold(*payment.GatewayProvider, gatewayName) {
		return fmt.Errorf("%w: gateway provider tidak cocok", gatewayProvider.ErrInvalidNotification)
	}
	if status.OrderID != "" && status.OrderID != payment.ID.String() {
		return fmt.Errorf("%w: order_id gateway tidak cocok", gatewayProvider.ErrInvalidNotification)
	}
	if status.PaymentType != "" && !strings.EqualFold(status.PaymentType, "qris") {
		return fmt.Errorf("%w: payment_type gateway bukan qris", gatewayProvider.ErrInvalidNotification)
	}
	if !sameAmount(status.GrossAmount, payment.Jumlah) {
		return fmt.Errorf("%w: gross_amount tidak cocok", gatewayProvider.ErrInvalidNotification)
	}
	return nil
}

func sameAmount(grossAmount string, amount float64) bool {
	value, err := strconv.ParseFloat(strings.TrimSpace(grossAmount), 64)
	if err != nil {
		return false
	}
	return math.Round(value*100) == math.Round(amount*100)
}

func normalizeGatewayStatus(status string) string {
	return strings.ToLower(strings.TrimSpace(status))
}

func optionalString(value string) *string {
	if value == "" {
		return nil
	}
	return &value
}

func derefString(value *string) string {
	if value == nil {
		return ""
	}
	return *value
}

func (s *PaymentService) GetPayment(ctx context.Context, paymentID uuid.UUID) (*domain.Payment, error) {
	return s.paymentRepo.FindByID(ctx, paymentID)
}

func (s *PaymentService) ListOrderPayments(ctx context.Context, orderID uuid.UUID) ([]domain.Payment, error) {
	if _, err := s.orderRepo.FindByID(ctx, orderID); err != nil {
		return nil, err
	}
	return s.paymentRepo.FindByOrderID(ctx, orderID)
}

func (s *PaymentService) ListPayments(ctx context.Context, userPhone string, req *paymentDTO.ListRequest) ([]domain.Payment, int64, error) {
	filter := domain.PaymentFilter{
		UserPhone: userPhone,
		OrderID:   req.OrderID,
		Page:      req.Page,
		PerPage:   req.PerPage,
	}
	if req.Status != nil {
		status := domain.PaymentStatus(*req.Status)
		filter.Status = &status
	}
	if req.Metode != nil {
		method := domain.PaymentMethod(*req.Metode)
		filter.Metode = &method
	}
	return s.paymentRepo.FindAll(ctx, filter)
}
