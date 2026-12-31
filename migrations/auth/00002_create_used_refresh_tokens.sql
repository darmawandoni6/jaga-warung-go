-- +goose Up
CREATE TABLE used_refresh_tokens (
    token_hash text PRIMARY KEY,
    session_id uuid NOT NULL REFERENCES session(id) ON DELETE CASCADE,
    used_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_used_refresh_tokens_session_id ON used_refresh_tokens(session_id);

-- +goose Down
DROP TABLE IF EXISTS used_refresh_tokens;
