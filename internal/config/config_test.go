package config

import "testing"

func TestValidateProductionSessionSecrets(t *testing.T) {
	strongAccess := "0123456789abcdef0123456789abcdef"
	strongRefresh := "fedcba9876543210fedcba9876543210"

	tests := []struct {
		name    string
		session SessionConfig
		wantErr bool
	}{
		{
			name:    "valid",
			session: SessionConfig{AccessSecret: strongAccess, RefreshSecret: strongRefresh},
		},
		{
			name:    "too short",
			session: SessionConfig{AccessSecret: "short", RefreshSecret: strongRefresh},
			wantErr: true,
		},
		{
			name:    "same secret",
			session: SessionConfig{AccessSecret: strongAccess, RefreshSecret: strongAccess},
			wantErr: true,
		},
		{
			name:    "placeholder",
			session: SessionConfig{AccessSecret: "change-me-access-secret-0123456789", RefreshSecret: strongRefresh},
			wantErr: true,
		},
		{
			name:    "default value",
			session: SessionConfig{AccessSecret: "access-secret", RefreshSecret: "refresh-secret"},
			wantErr: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := validateProductionSessionSecrets(tt.session)
			if (err != nil) != tt.wantErr {
				t.Fatalf("validateProductionSessionSecrets() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}
