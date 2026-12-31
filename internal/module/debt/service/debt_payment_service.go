package service

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"math"
	"strconv"
	"strings"
	"time"

	"jaga-warung-go/internal/module/debt/domain"
	debtDTO "jaga-warung-go/internal/module/debt/dto/debt"
	gatewayProvider "jaga-warung-go/internal/module/payment-gateway/provider"
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/database"
	appLogger "jaga-warung-go/internal/shared/logger"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

const (
	debtPaymentReasonUserCancelled     = "user_cancelled"
	debtPaymentReasonGatewayChargeFail = "gateway_charge_failed"
)

type DebtPaymentService struct {
	debtRepo    domain.DebtRepository
	paymentRepo domain.DebtPaymentRepository
	gateways    gatewayProvider.Registry
	db          *gorm.DB
}

func NewDebtPaymentService(
	debtRepo domain.DebtRepository,
	paymentRepo domain.DebtPaymentRepository,
	gateways gatewayProvider.Registry,
	db *gorm.DB,
) *DebtPaymentService {
	return &DebtPaymentService{
		debtRepo:    debtRepo,
		paymentRepo: paymentRepo,
		gateways:    gateways,
		db:          db,
	}
}

func (s *DebtPaymentService) CreatePayment(ctx context.Context, userPhone string, debtID uuid.UUID, req *debtDTO.CreatePaymentRequest) (*domain.DebtPayment, *domain.Debt, error) {
	if !req.Metode.IsValid() {
		return nil, nil, domain.ErrDebtPaymentInvalidMethod
	}

	var gateway gatewayProvider.PaymentGateway
	if req.Metode == domain.DebtPaymentMethodQRIS {
		var err error
		gateway, err = s.gateways.Default()
		if err != nil {
			if errors.Is(err, gatewayProvider.ErrGatewayNotFound) || errors.Is(err, gatewayProvider.ErrGatewayNotConfigured) {
				return nil, nil, domain.ErrDebtPaymentGatewayUnavailable
			}
			return nil, nil, err
		}
	}

	var payment *domain.DebtPayment
	var resultDebt *domain.Debt

	err := database.WithTx(ctx, s.db, func(txCtx context.Context) error {
		debt, err := s.debtRepo.FindByIDForUpdate(txCtx, debtID)
		if err != nil {
			return err
		}
		if debt.UserPhone != userPhone {
			return domain.ErrDebtNotFound
		}
		if err := debt.ValidatePaymentAmount(req.Amount); err != nil {
			return err
		}
		if req.Metode == domain.DebtPaymentMethodQRIS && !isWholeAmount(req.Amount) {
			return domain.ErrDebtPaymentQRISAmountMustBeInteger
		}

		payment = &domain.DebtPayment{
			DebtID: debt.ID,
			Amount: req.Amount,
			Metode: req.Metode,
			Status: domain.DebtPaymentStatusPending,
		}

		if req.Metode == domain.DebtPaymentMethodCash {
			paidAt := time.Now().UTC()
			if err := applyPaidPayment(debt, req.Amount, paidAt); err != nil {
				return err
			}
			payment.Status = domain.DebtPaymentStatusPaid
			payment.PaidAt = &paidAt
			if err := s.paymentRepo.Create(txCtx, payment); err != nil {
				return err
			}
			if err := s.debtRepo.UpdatePaymentState(txCtx, debt.ID, debt.RemainingAmount, debt.Status, debt.PaidAt); err != nil {
				return err
			}
			resultDebt = debt
			return nil
		}

		name := gateway.Name()
		payment.GatewayProvider = &name
		if err := s.paymentRepo.Create(txCtx, payment); err != nil {
			return err
		}
		resultDebt = debt
		return nil
	})
	if err != nil {
		return nil, nil, err
	}

	if req.Metode != domain.DebtPaymentMethodQRIS {
		return payment, resultDebt, nil
	}

	charge, err := gateway.CreateQRIS(ctx, gatewayProvider.QRISChargeInput{
		OrderID:       domain.DebtGatewayOrderID(payment.ID),
		Amount:        int64(math.Round(payment.Amount)),
		CustomerName:  resultDebt.CustomerName,
		CustomerPhone: resultDebt.CustomerPhone,
	})
	if err != nil {
		if failErr := s.markPendingPaymentTerminal(
			context.WithoutCancel(ctx),
			payment.ID,
			domain.DebtPaymentStatusFailed,
			debtPaymentReasonGatewayChargeFail,
		); failErr != nil {
			appLogger.Error(ctx, failErr, slog.String("debt_payment_id", payment.ID.String()))
		}
		return nil, nil, apperr.Wrap(apperr.CodeInternal, "gagal membuat pembayaran QRIS", err)
	}

	persistCtx := context.WithoutCancel(ctx)
	err = database.WithTx(persistCtx, s.db, func(txCtx context.Context) error {
		current, err := s.paymentRepo.FindByIDForUpdate(txCtx, payment.ID)
		if err != nil {
			return err
		}
		if current.Status != domain.DebtPaymentStatusPending {
			return domain.ErrDebtPaymentNotPending
		}
		if err := s.paymentRepo.UpdateGatewayCharge(txCtx, payment.ID, domain.DebtPaymentGatewayCharge{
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

	return payment, resultDebt, nil
}

func (s *DebtPaymentService) SyncPayment(ctx context.Context, userPhone string, debtID, paymentID uuid.UUID) (*domain.DebtPayment, *domain.Debt, error) {
	payment, _, err := s.findOwnedPayment(ctx, userPhone, debtID, paymentID)
	if err != nil {
		return nil, nil, err
	}
	if payment.Metode != domain.DebtPaymentMethodQRIS {
		return nil, nil, domain.ErrDebtPaymentNotQRIS
	}
	if payment.GatewayProvider == nil {
		return nil, nil, domain.ErrDebtPaymentGatewayUnavailable
	}

	gateway, err := s.gateways.Get(*payment.GatewayProvider)
	if err != nil {
		if errors.Is(err, gatewayProvider.ErrGatewayNotFound) || errors.Is(err, gatewayProvider.ErrGatewayNotConfigured) {
			return nil, nil, domain.ErrDebtPaymentGatewayUnavailable
		}
		return nil, nil, err
	}

	status, err := gateway.GetStatus(ctx, domain.DebtGatewayOrderID(payment.ID))
	if err != nil {
		return nil, nil, apperr.Internal(err)
	}
	return s.applyGatewayStatus(ctx, payment, gateway, status)
}

func (s *DebtPaymentService) CancelPayment(ctx context.Context, userPhone string, debtID, paymentID uuid.UUID) (*domain.DebtPayment, *domain.Debt, error) {
	payment, debt, err := s.findOwnedPayment(ctx, userPhone, debtID, paymentID)
	if err != nil {
		return nil, nil, err
	}
	if payment.Status == domain.DebtPaymentStatusCancelled {
		return payment, debt, nil
	}
	if payment.Status != domain.DebtPaymentStatusPending {
		return nil, nil, domain.ErrDebtPaymentNotPending
	}

	if payment.Metode == domain.DebtPaymentMethodCash {
		return s.transitionPendingToTerminal(
			ctx,
			payment.ID,
			domain.DebtPaymentStatusCancelled,
			debtPaymentReasonUserCancelled,
			"",
			true,
		)
	}
	if payment.Metode != domain.DebtPaymentMethodQRIS {
		return nil, nil, domain.ErrDebtPaymentNotQRIS
	}
	if payment.GatewayProvider == nil {
		return nil, nil, domain.ErrDebtPaymentGatewayUnavailable
	}

	gateway, err := s.gateways.Get(*payment.GatewayProvider)
	if err != nil {
		if errors.Is(err, gatewayProvider.ErrGatewayNotFound) || errors.Is(err, gatewayProvider.ErrGatewayNotConfigured) {
			return nil, nil, domain.ErrDebtPaymentGatewayUnavailable
		}
		return nil, nil, err
	}

	gatewayOrderID := domain.DebtGatewayOrderID(payment.ID)
	status, err := gateway.GetStatus(ctx, gatewayOrderID)
	if err != nil {
		return nil, nil, apperr.Internal(err)
	}
	if err := validateDebtGatewayStatus(payment, gateway.Name(), status); err != nil {
		return nil, nil, err
	}
	rawStatus := normalizeGatewayStatus(status.TransactionStatus)
	if rawStatus != "pending" && rawStatus != "deny" {
		return s.applyGatewayStatus(ctx, payment, gateway, status)
	}

	if err := gateway.Cancel(ctx, gatewayOrderID); err != nil {
		latest, statusErr := gateway.GetStatus(ctx, gatewayOrderID)
		if statusErr == nil && latest != nil {
			latestStatus := normalizeGatewayStatus(latest.TransactionStatus)
			if latestStatus != "pending" && latestStatus != "deny" {
				if p, d, applyErr := s.applyGatewayStatus(ctx, payment, gateway, latest); applyErr == nil {
					return p, d, nil
				}
			}
		}
		return nil, nil, apperr.Internal(err)
	}

	return s.transitionPendingToTerminal(
		ctx,
		payment.ID,
		domain.DebtPaymentStatusCancelled,
		debtPaymentReasonUserCancelled,
		"cancel",
		true,
	)
}

func (s *DebtPaymentService) HandleGatewayNotification(ctx context.Context, providerName string, payload []byte) error {
	gateway, err := s.gateways.Get(providerName)
	if err != nil {
		return err
	}

	notification, err := gateway.VerifyNotification(payload)
	if err != nil {
		return err
	}
	paymentID, ok := domain.ParseDebtGatewayOrderID(notification.OrderID)
	if !ok {
		appLogger.Warn(ctx, "ignoring gateway notification for non-debt order_id",
			slog.String("gateway", gateway.Name()),
			slog.String("order_id", notification.OrderID),
		)
		return nil
	}

	payment, err := s.paymentRepo.FindByID(ctx, paymentID)
	if err != nil {
		if errors.Is(err, domain.ErrDebtPaymentNotFound) {
			appLogger.Warn(ctx, "ignoring gateway notification for unknown debt payment",
				slog.String("gateway", gateway.Name()),
				slog.String("debt_payment_id", paymentID.String()),
			)
			return nil
		}
		return err
	}

	status, err := gateway.GetStatus(ctx, notification.OrderID)
	if err != nil {
		return err
	}
	_, _, err = s.applyGatewayStatus(ctx, payment, gateway, status)
	return err
}

func (s *DebtPaymentService) applyGatewayStatus(ctx context.Context, payment *domain.DebtPayment, gateway gatewayProvider.PaymentGateway, status *gatewayProvider.GatewayStatus) (*domain.DebtPayment, *domain.Debt, error) {
	if err := validateDebtGatewayStatus(payment, gateway.Name(), status); err != nil {
		return nil, nil, err
	}

	rawStatus := normalizeGatewayStatus(status.TransactionStatus)
	switch rawStatus {
	case "settlement", "capture":
		return s.completePayment(ctx, payment.ID, rawStatus)
	case "pending":
		return s.markGatewayPending(ctx, payment.ID, rawStatus)
	case "deny":
		appLogger.Warn(ctx, "gateway payment denied, keep pending",
			slog.String("debt_payment_id", payment.ID.String()),
			slog.String("gateway", gateway.Name()),
		)
		return s.markGatewayPending(ctx, payment.ID, rawStatus)
	case "expire", "expired":
		return s.transitionPendingToTerminal(
			ctx,
			payment.ID,
			domain.DebtPaymentStatusExpired,
			gateway.Name()+"_expired",
			rawStatus,
			false,
		)
	case "cancel":
		return s.transitionPendingToTerminal(
			ctx,
			payment.ID,
			domain.DebtPaymentStatusCancelled,
			gateway.Name()+"_cancelled",
			rawStatus,
			false,
		)
	case "failure":
		return s.transitionPendingToTerminal(
			ctx,
			payment.ID,
			domain.DebtPaymentStatusFailed,
			gateway.Name()+"_failure",
			rawStatus,
			false,
		)
	case "refund":
		appLogger.Warn(ctx, "gateway refund status ignored",
			slog.String("debt_payment_id", payment.ID.String()),
			slog.String("gateway", gateway.Name()),
		)
		debt, err := s.debtRepo.FindByID(ctx, payment.DebtID)
		return payment, debt, err
	default:
		appLogger.Warn(ctx, "unknown gateway status ignored",
			slog.String("debt_payment_id", payment.ID.String()),
			slog.String("gateway", gateway.Name()),
			slog.String("status", status.TransactionStatus),
		)
		debt, err := s.debtRepo.FindByID(ctx, payment.DebtID)
		return payment, debt, err
	}
}

func (s *DebtPaymentService) completePayment(ctx context.Context, paymentID uuid.UUID, gatewayStatus string) (*domain.DebtPayment, *domain.Debt, error) {
	var (
		paymentResult *domain.DebtPayment
		debtResult    *domain.Debt
	)

	err := database.WithTx(ctx, s.db, func(txCtx context.Context) error {
		payment, err := s.paymentRepo.FindByIDForUpdate(txCtx, paymentID)
		if err != nil {
			return err
		}
		if payment.Metode != domain.DebtPaymentMethodQRIS {
			return domain.ErrDebtPaymentNotQRIS
		}

		debt, err := s.debtRepo.FindByIDForUpdate(txCtx, payment.DebtID)
		if err != nil {
			return err
		}

		if payment.Status == domain.DebtPaymentStatusPaid {
			paymentResult = payment
			debtResult = debt
			return nil
		}
		if payment.Status != domain.DebtPaymentStatusPending {
			return domain.ErrDebtPaymentNotPending
		}

		paidAt := time.Now().UTC()
		if err := applyPaidPayment(debt, payment.Amount, paidAt); err != nil {
			return err
		}
		if err := s.paymentRepo.UpdateStatus(txCtx, payment.ID, domain.DebtPaymentStatusPaid, &paidAt, nil); err != nil {
			return err
		}
		if gatewayStatus != "" {
			if err := s.paymentRepo.UpdateGatewayStatus(txCtx, payment.ID, gatewayStatus); err != nil {
				return err
			}
			payment.GatewayStatus = optionalString(gatewayStatus)
		}
		if err := s.debtRepo.UpdatePaymentState(txCtx, debt.ID, debt.RemainingAmount, debt.Status, debt.PaidAt); err != nil {
			return err
		}

		payment.Status = domain.DebtPaymentStatusPaid
		payment.PaidAt = &paidAt
		paymentResult = payment
		debtResult = debt
		return nil
	})
	if err != nil {
		return nil, nil, err
	}
	return paymentResult, debtResult, nil
}

func (s *DebtPaymentService) markGatewayPending(ctx context.Context, paymentID uuid.UUID, gatewayStatus string) (*domain.DebtPayment, *domain.Debt, error) {
	var (
		paymentResult *domain.DebtPayment
		debtResult    *domain.Debt
	)

	err := database.WithTx(ctx, s.db, func(txCtx context.Context) error {
		payment, err := s.paymentRepo.FindByIDForUpdate(txCtx, paymentID)
		if err != nil {
			return err
		}
		if payment.Status == domain.DebtPaymentStatusPending {
			if err := s.paymentRepo.UpdateGatewayStatus(txCtx, payment.ID, gatewayStatus); err != nil {
				return err
			}
			payment.GatewayStatus = optionalString(gatewayStatus)
		}
		debt, err := s.debtRepo.FindByID(txCtx, payment.DebtID)
		if err != nil {
			return err
		}
		paymentResult = payment
		debtResult = debt
		return nil
	})
	if err != nil {
		return nil, nil, err
	}
	return paymentResult, debtResult, nil
}

func (s *DebtPaymentService) transitionPendingToTerminal(ctx context.Context, paymentID uuid.UUID, localStatus domain.DebtPaymentStatus, reason string, gatewayStatus string, strict bool) (*domain.DebtPayment, *domain.Debt, error) {
	var (
		paymentResult *domain.DebtPayment
		debtResult    *domain.Debt
	)

	err := database.WithTx(ctx, s.db, func(txCtx context.Context) error {
		payment, err := s.paymentRepo.FindByIDForUpdate(txCtx, paymentID)
		if err != nil {
			return err
		}
		debt, err := s.debtRepo.FindByID(txCtx, payment.DebtID)
		if err != nil {
			return err
		}

		if payment.Status == localStatus {
			paymentResult = payment
			debtResult = debt
			return nil
		}
		if payment.Status != domain.DebtPaymentStatusPending {
			if strict {
				return domain.ErrDebtPaymentNotPending
			}
			appLogger.Warn(txCtx, "ignore gateway transition on terminal debt payment",
				slog.String("debt_payment_id", payment.ID.String()),
				slog.String("debt_payment_status", string(payment.Status)),
				slog.String("gateway_status", gatewayStatus),
			)
			paymentResult = payment
			debtResult = debt
			return nil
		}

		reasonValue := reason
		if err := s.paymentRepo.UpdateStatus(txCtx, payment.ID, localStatus, nil, &reasonValue); err != nil {
			return err
		}
		if gatewayStatus != "" {
			if err := s.paymentRepo.UpdateGatewayStatus(txCtx, payment.ID, gatewayStatus); err != nil {
				return err
			}
			payment.GatewayStatus = optionalString(gatewayStatus)
		}

		payment.Status = localStatus
		payment.Reason = &reasonValue
		paymentResult = payment
		debtResult = debt
		return nil
	})
	if err != nil {
		return nil, nil, err
	}
	return paymentResult, debtResult, nil
}

func (s *DebtPaymentService) markPendingPaymentTerminal(ctx context.Context, paymentID uuid.UUID, status domain.DebtPaymentStatus, reason string) error {
	return database.WithTx(ctx, s.db, func(txCtx context.Context) error {
		payment, err := s.paymentRepo.FindByIDForUpdate(txCtx, paymentID)
		if err != nil {
			return err
		}
		if payment.Status != domain.DebtPaymentStatusPending {
			return nil
		}
		reasonValue := reason
		return s.paymentRepo.UpdateStatus(txCtx, payment.ID, status, nil, &reasonValue)
	})
}

func (s *DebtPaymentService) findOwnedPayment(ctx context.Context, userPhone string, debtID, paymentID uuid.UUID) (*domain.DebtPayment, *domain.Debt, error) {
	payment, err := s.paymentRepo.FindByID(ctx, paymentID)
	if err != nil {
		return nil, nil, err
	}
	if payment.DebtID != debtID {
		return nil, nil, domain.ErrDebtPaymentNotFound
	}
	debt, err := s.debtRepo.FindByID(ctx, debtID)
	if err != nil {
		return nil, nil, err
	}
	if debt.UserPhone != userPhone {
		return nil, nil, domain.ErrDebtNotFound
	}
	return payment, debt, nil
}

func applyPaidPayment(debt *domain.Debt, amount float64, paidAt time.Time) error {
	if err := debt.ValidatePaymentAmount(amount); err != nil {
		return err
	}
	remaining := math.Round((debt.RemainingAmount-amount)*100) / 100
	if remaining < 0 {
		remaining = 0
	}
	debt.RemainingAmount = remaining
	if remaining == 0 {
		debt.Status = domain.DebtStatusPaid
		debt.PaidAt = &paidAt
	}
	return nil
}

func validateDebtGatewayStatus(payment *domain.DebtPayment, gatewayName string, status *gatewayProvider.GatewayStatus) error {
	if status == nil {
		return fmt.Errorf("%w: status kosong", gatewayProvider.ErrInvalidNotification)
	}
	if payment.Metode != domain.DebtPaymentMethodQRIS {
		return fmt.Errorf("%w: payment bukan qris", gatewayProvider.ErrInvalidNotification)
	}
	if payment.GatewayProvider == nil || !strings.EqualFold(*payment.GatewayProvider, gatewayName) {
		return fmt.Errorf("%w: gateway provider tidak cocok", gatewayProvider.ErrInvalidNotification)
	}
	expectedOrderID := domain.DebtGatewayOrderID(payment.ID)
	if status.OrderID != "" && status.OrderID != expectedOrderID {
		return fmt.Errorf("%w: order_id gateway tidak cocok", gatewayProvider.ErrInvalidNotification)
	}
	if status.PaymentType != "" && !strings.EqualFold(status.PaymentType, "qris") {
		return fmt.Errorf("%w: payment_type gateway bukan qris", gatewayProvider.ErrInvalidNotification)
	}
	if !sameAmount(status.GrossAmount, payment.Amount) {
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

func isWholeAmount(amount float64) bool {
	return math.Abs(amount-math.Round(amount)) <= 1e-6
}

func optionalString(value string) *string {
	if value == "" {
		return nil
	}
	return &value
}
