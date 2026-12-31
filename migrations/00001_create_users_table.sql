-- +goose Up
CREATE TABLE users (
    phone         varchar(15) PRIMARY KEY,
    password_hash text NOT NULL,
    name          varchar(100) NOT NULL DEFAULT '',
    store_name    varchar(100) NOT NULL DEFAULT '',
    store_address text NOT NULL DEFAULT '',
    store_phone   varchar(15) NOT NULL DEFAULT '',
    store_logo    text NOT NULL DEFAULT '',
    created_at    timestamptz NOT NULL DEFAULT now(),
    updated_at    timestamptz NOT NULL DEFAULT now()
);

INSERT INTO users (phone, password_hash)
VALUES ('081234567890', '$2a$10$/eqCDY2bq8RfDe.tqFbQhOIO43kETWHWNNSen.PvMDG.0AQshmVA6')
ON CONFLICT (phone) DO NOTHING;

-- +goose Down
DROP TABLE IF EXISTS users;
