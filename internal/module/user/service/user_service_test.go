package service

import (
	"context"
	"errors"
	"jaga-warung-go/internal/module/auth/dto/login"
	"jaga-warung-go/internal/module/user/domain"
	userDTO "jaga-warung-go/internal/module/user/dto/user"
	"testing"
)

type fakeUserRepository struct {
	user *domain.UserModel
}

func (r *fakeUserRepository) GetUserByPhone(_ context.Context, phone string) (*domain.UserModel, error) {
	if r.user == nil || r.user.Phone != phone {
		return nil, domain.ErrUserNotFound
	}
	copy := *r.user
	return &copy, nil
}

func (r *fakeUserRepository) UpdateUser(_ context.Context, user *domain.UserModel) error {
	if r.user == nil || r.user.Phone != user.Phone {
		return domain.ErrUserNotFound
	}
	copy := *user
	r.user = &copy
	return nil
}

type fakeHasher struct{}

func (fakeHasher) Hash(password string) (string, error) { return "hash:" + password, nil }
func (fakeHasher) Compare(hash, password string) error {
	if hash != "hash:"+password {
		return errors.New("mismatch")
	}
	return nil
}

type fakeSessionManager struct {
	calls int
	phone string
}

func (m *fakeSessionManager) RotateSession(_ context.Context, phone string) (*login.LoginResponse, error) {
	m.calls++
	m.phone = phone
	return &login.LoginResponse{AccessToken: "new-access", RefreshToken: "new-refresh"}, nil
}

func strPtr(s string) *string { return &s }

func TestUpdateProfileWithoutPasswordKeepsSession(t *testing.T) {
	repo := &fakeUserRepository{user: &domain.UserModel{Phone: "081234567890", PasswordHash: "hash:old", Name: "Lama"}}
	sessions := &fakeSessionManager{}
	svc := NewUserService(repo, fakeHasher{}, sessions)

	updated, token, err := svc.UpdateProfile(context.Background(), "081234567890", &userDTO.UpdateRequest{Name: strPtr("Baru")})
	if err != nil {
		t.Fatalf("UpdateProfile() error = %v", err)
	}
	if updated.Name != "Baru" || updated.PasswordHash != "hash:old" {
		t.Fatalf("unexpected user: %+v", updated)
	}
	if token != nil {
		t.Fatalf("token should be nil, got %+v", token)
	}
	if sessions.calls != 0 {
		t.Fatalf("RotateSession called %d times", sessions.calls)
	}
}

func TestUpdateProfilePasswordChangeRotatesSession(t *testing.T) {
	repo := &fakeUserRepository{user: &domain.UserModel{Phone: "081234567890", PasswordHash: "hash:old"}}
	sessions := &fakeSessionManager{}
	svc := NewUserService(repo, fakeHasher{}, sessions)

	updated, token, err := svc.UpdateProfile(context.Background(), "081234567890", &userDTO.UpdateRequest{
		OldPassword: strPtr("old"),
		NewPassword: strPtr("new"),
	})
	if err != nil {
		t.Fatalf("UpdateProfile() error = %v", err)
	}
	if updated.PasswordHash != "hash:new" {
		t.Fatalf("password hash = %q", updated.PasswordHash)
	}
	if token == nil || token.AccessToken != "new-access" {
		t.Fatalf("token = %+v", token)
	}
	if sessions.calls != 1 || sessions.phone != "081234567890" {
		t.Fatalf("RotateSession calls=%d phone=%q", sessions.calls, sessions.phone)
	}
}

func TestUpdateProfileWrongOldPasswordRejected(t *testing.T) {
	repo := &fakeUserRepository{user: &domain.UserModel{Phone: "081234567890", PasswordHash: "hash:old"}}
	sessions := &fakeSessionManager{}
	svc := NewUserService(repo, fakeHasher{}, sessions)

	_, _, err := svc.UpdateProfile(context.Background(), "081234567890", &userDTO.UpdateRequest{
		OldPassword: strPtr("wrong"),
		NewPassword: strPtr("new"),
	})
	if !errors.Is(err, domain.ErrInvalidOldPassword) {
		t.Fatalf("error = %v, want ErrInvalidOldPassword", err)
	}
	if repo.user.PasswordHash != "hash:old" || sessions.calls != 0 {
		t.Fatalf("user/session mutated: hash=%q calls=%d", repo.user.PasswordHash, sessions.calls)
	}
}

func TestUpdateRequestRequiresPasswordPair(t *testing.T) {
	onlyNew := userDTO.UpdateRequest{NewPassword: strPtr("new")}
	if err := onlyNew.Validate(); err == nil {
		t.Fatal("new password without old password should fail")
	}
	onlyOld := userDTO.UpdateRequest{OldPassword: strPtr("old")}
	if err := onlyOld.Validate(); err == nil {
		t.Fatal("old password without new password should fail")
	}
	both := userDTO.UpdateRequest{OldPassword: strPtr("old"), NewPassword: strPtr("new")}
	if err := both.Validate(); err != nil {
		t.Fatalf("valid pair rejected: %v", err)
	}
}
