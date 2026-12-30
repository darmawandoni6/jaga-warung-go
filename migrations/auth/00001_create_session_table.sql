-- +goose Up
CREATE TABLE session (
    id                 uuid PRIMARY KEY,
    phone              varchar(15) NOT NULL,
    refresh_token_hash text NOT NULL,
    expires_at         timestamptz NOT NULL,
    revoked_at         timestamptz,
    created_at         timestamptz NOT NULL DEFAULT now(),
    updated_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_session_phone ON session(phone);

-- +goose Down
DROP TABLE IF EXISTS session;
