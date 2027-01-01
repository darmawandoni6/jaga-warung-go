-- +goose Up
ALTER TABLE orders
    ADD COLUMN discount_type varchar(10) NOT NULL DEFAULT 'nominal'
        CHECK (discount_type IN ('nominal', 'percent')),
    ADD COLUMN discount_value double precision NOT NULL DEFAULT 0
        CHECK (discount_value >= 0);

-- +goose Down
ALTER TABLE orders
    DROP COLUMN IF EXISTS discount_value,
    DROP COLUMN IF EXISTS discount_type;
