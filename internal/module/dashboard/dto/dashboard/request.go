package dashboard

import (
	"jaga-warung-go/internal/shared/apperr"
	"jaga-warung-go/internal/shared/httpx"
	"strings"
	"time"
)

type SummaryRequest struct {
	From string `form:"from" validate:"omitempty,datetime=2006-01-02"`
	To   string `form:"to" validate:"omitempty,datetime=2006-01-02"`
}

func (r *SummaryRequest) Normalize() {
	r.From = strings.TrimSpace(r.From)
	r.To = strings.TrimSpace(r.To)
}

func (r SummaryRequest) Validate() error {
	return httpx.Validate(r)
}

func (r SummaryRequest) Period(now time.Time) (time.Time, time.Time, error) {
	nowUTC := now.UTC()
	to := time.Date(nowUTC.Year(), nowUTC.Month(), nowUTC.Day(), 0, 0, 0, 0, time.UTC)
	if r.To != "" {
		parsed, err := time.Parse("2006-01-02", r.To)
		if err != nil {
			return time.Time{}, time.Time{}, apperr.New(apperr.CodeInvalidInput, "format tanggal to tidak valid")
		}
		to = parsed
	}

	from := time.Date(to.Year(), to.Month(), 1, 0, 0, 0, 0, time.UTC)
	if r.From != "" {
		parsed, err := time.Parse("2006-01-02", r.From)
		if err != nil {
			return time.Time{}, time.Time{}, apperr.New(apperr.CodeInvalidInput, "format tanggal from tidak valid")
		}
		from = parsed
	}

	if from.After(to) {
		return time.Time{}, time.Time{}, apperr.New(apperr.CodeInvalidInput, "tanggal from tidak boleh setelah to")
	}
	return from, to, nil
}
