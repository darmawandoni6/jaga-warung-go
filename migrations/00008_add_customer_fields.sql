-- +goose Up
ALTER TABLE orders
    ADD COLUMN customer_name varchar(200),
    ADD COLUMN customer_phone varchar(20);

-- +goose Down
ALTER TABLE orders
    DROP COLUMN IF EXISTS customer_name,
    DROP COLUMN IF EXISTS customer_phone;
