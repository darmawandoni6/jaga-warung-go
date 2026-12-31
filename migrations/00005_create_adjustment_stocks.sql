-- +goose Up
CREATE TABLE adjustment_stocks (
    id         uuid PRIMARY KEY,
    product_id uuid NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    jumlah     integer NOT NULL CHECK (jumlah > 0),
    stok_awal  integer NOT NULL CHECK (stok_awal >= 0),
    stok_akhir integer NOT NULL CHECK (stok_akhir >= 0),
    jenis      varchar(20) NOT NULL CHECK (jenis IN ('masuk', 'keluar')),
    alasan     varchar(255) NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_adjustment_stocks_product_id ON adjustment_stocks(product_id);
CREATE INDEX idx_adjustment_stocks_created_at ON adjustment_stocks(created_at);

-- +goose Down
DROP TABLE IF EXISTS adjustment_stocks;
