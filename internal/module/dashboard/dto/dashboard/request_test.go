package dashboard

import (
	"testing"
	"time"
)

func TestSummaryRequestPeriod(t *testing.T) {
	now := time.Date(2027, 1, 15, 10, 0, 0, 0, time.UTC)

	from, to, err := SummaryRequest{}.Period(now)
	if err != nil {
		t.Fatalf("default period error = %v", err)
	}
	if !from.Equal(time.Date(2027, 1, 1, 0, 0, 0, 0, time.UTC)) || !to.Equal(time.Date(2027, 1, 15, 0, 0, 0, 0, time.UTC)) {
		t.Fatalf("default period = %v..%v", from, to)
	}

	from, to, err = SummaryRequest{From: "2026-12-01", To: "2026-12-31"}.Period(now)
	if err != nil || from.Format("2006-01-02") != "2026-12-01" || to.Format("2006-01-02") != "2026-12-31" {
		t.Fatalf("explicit period = %v..%v err=%v", from, to, err)
	}

	if _, _, err := (SummaryRequest{From: "2027-01-10", To: "2027-01-01"}).Period(now); err == nil {
		t.Fatal("from after to should fail")
	}
	if _, _, err := (SummaryRequest{From: "10-01-2027"}).Period(now); err == nil {
		t.Fatal("invalid date format should fail")
	}
}
