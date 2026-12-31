package service

import "testing"

func TestSameAmountComparesRupiahCents(t *testing.T) {
	cases := []struct {
		gross  string
		amount float64
		want   bool
	}{
		{"15000.00", 15000, true},
		{"15000", 15000, true},
		{"15000.50", 15000.5, true},
		{"15000.00", 15001, false},
		{"", 15000, false},
		{"abc", 15000, false},
	}
	for _, tc := range cases {
		if got := sameAmount(tc.gross, tc.amount); got != tc.want {
			t.Fatalf("sameAmount(%q, %v) = %v, want %v", tc.gross, tc.amount, got, tc.want)
		}
	}
}
