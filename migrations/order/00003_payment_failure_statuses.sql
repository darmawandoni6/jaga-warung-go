-- +goose Up
ALTER TABLE payments
    DROP CONSTRAINT IF EXISTS payments_status_check;

ALTER TABLE payments
    ADD CONSTRAINT payments_status_check CHECK (status IN ('pending', 'paid', 'cancelled', 'expired', 'failed'));

ALTER TABLE payments
    ADD COLUMN reason varchar(255);

-- +goose Down
ALTER TABLE payments
    DROP COLUMN IF EXISTS reason;

ALTER TABLE payments
    DROP CONSTRAINT IF EXISTS payments_status_check;

ALTER TABLE payments
    ADD CONSTRAINT payments_status_check CHECK (status IN ('pending', 'paid', 'cancelled'));
