package service

import (
	"context"
	"fmt"
	"jaga-warung-go/internal/module/notification/domain"
	"math"
	"strconv"
	"strings"
	"time"
)

const limitPerType = 10

var wib = time.FixedZone("WIB", 7*60*60)

type NotificationService struct {
	repo domain.Repository
	now  func() time.Time
}

func NewService(repo domain.Repository) *NotificationService {
	return &NotificationService{repo: repo, now: time.Now}
}

func (s *NotificationService) List(ctx context.Context, userPhone string) ([]domain.Notification, error) {
	debts, err := s.repo.FindOverdueDebts(ctx, userPhone, s.now().In(wib).Format("2006-01-02"), limitPerType)
	if err != nil {
		return nil, err
	}
	products, err := s.repo.FindLowStockProducts(ctx, limitPerType)
	if err != nil {
		return nil, err
	}
	payments, err := s.repo.FindPendingPayments(ctx, userPhone, limitPerType)
	if err != nil {
		return nil, err
	}

	items := make([]domain.Notification, 0, len(debts)+len(products)+len(payments))
	for _, debt := range debts {
		items = append(items, domain.Notification{
			Type:        domain.TypeDebtOverdue,
			Severity:    domain.SeverityDanger,
			Title:       "Kasbon jatuh tempo",
			Message:     fmt.Sprintf("Kasbon %s sebesar Rp %s jatuh tempo %s", debt.CustomerName, formatIDR(debt.RemainingAmount), debt.DueDate.In(wib).Format("2006-01-02")),
			ReferenceID: debt.DebtID,
		})
	}
	for _, product := range products {
		items = append(items, domain.Notification{
			Type:        domain.TypeLowStock,
			Severity:    domain.SeverityWarning,
			Title:       "Stok menipis",
			Message:     fmt.Sprintf("Stok %s tersisa %d %s (minimum %d)", product.Name, product.Stok, product.Satuan, product.StokMinimum),
			ReferenceID: product.ProductID,
		})
	}
	for _, payment := range payments {
		items = append(items, domain.Notification{
			Type:        domain.TypePaymentPending,
			Severity:    domain.SeverityInfo,
			Title:       "Pembayaran menunggu",
			Message:     fmt.Sprintf("Pembayaran %s sebesar Rp %s menunggu diselesaikan", strings.ToUpper(payment.Metode), formatIDR(payment.Amount)),
			ReferenceID: payment.PaymentID,
		})
	}
	return items, nil
}

func formatIDR(amount float64) string {
	digits := strconv.FormatInt(int64(math.Round(amount)), 10)
	negative := strings.HasPrefix(digits, "-")
	if negative {
		digits = digits[1:]
	}
	var b strings.Builder
	for i, r := range digits {
		if i > 0 && (len(digits)-i)%3 == 0 {
			b.WriteByte('.')
		}
		b.WriteRune(r)
	}
	if negative {
		return "-" + b.String()
	}
	return b.String()
}
