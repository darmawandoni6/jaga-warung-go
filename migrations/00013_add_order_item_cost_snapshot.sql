-- +goose Up
ALTER TABLE order_items
    ADD COLUMN harga_modal double precision NOT NULL DEFAULT 0
        CHECK (harga_modal >= 0);

-- +goose Down
ALTER TABLE order_items
    DROP COLUMN IF EXISTS harga_modal;
