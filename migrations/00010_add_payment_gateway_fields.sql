-- +goose Up
ALTER TABLE payments
    ADD COLUMN gateway_provider varchar(30),
    ADD COLUMN gateway_transaction_id varchar(100),
    ADD COLUMN gateway_status varchar(30),
    ADD COLUMN qr_string text,
    ADD COLUMN qr_image_url text,
    ADD COLUMN expires_at timestamptz;

-- +goose Down
ALTER TABLE payments
    DROP COLUMN IF EXISTS expires_at,
    DROP COLUMN IF EXISTS qr_image_url,
    DROP COLUMN IF EXISTS qr_string,
    DROP COLUMN IF EXISTS gateway_status,
    DROP COLUMN IF EXISTS gateway_transaction_id,
    DROP COLUMN IF EXISTS gateway_provider;
