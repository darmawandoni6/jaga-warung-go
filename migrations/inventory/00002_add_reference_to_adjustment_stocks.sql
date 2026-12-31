-- +goose Up
ALTER TABLE adjustment_stocks
    ADD COLUMN reference_type varchar(50),
    ADD COLUMN reference_id uuid;

CREATE INDEX idx_adjustment_stocks_reference ON adjustment_stocks(reference_type, reference_id);

-- +goose Down
DROP INDEX IF EXISTS idx_adjustment_stocks_reference;
ALTER TABLE adjustment_stocks
    DROP COLUMN IF EXISTS reference_type,
    DROP COLUMN IF EXISTS reference_id;
