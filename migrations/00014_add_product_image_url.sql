-- +goose Up
ALTER TABLE products
    ADD COLUMN image_url varchar(500) NOT NULL DEFAULT '';

-- +goose Down
ALTER TABLE products
    DROP COLUMN IF EXISTS image_url;
