-- +goose Up
CREATE TABLE categories (
    id         uuid PRIMARY KEY,
    name       varchar(100) NOT NULL UNIQUE,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE products (
    id           uuid PRIMARY KEY,
    name         varchar(200) NOT NULL,
    barcode      varchar(64) UNIQUE,
    harga_modal  double precision NOT NULL DEFAULT 0,
    harga_jual   double precision NOT NULL DEFAULT 0,
    stok         integer NOT NULL DEFAULT 0,
    stok_minimum integer NOT NULL DEFAULT 0,
    satuan       varchar(20) NOT NULL DEFAULT 'pcs',
    aktif        boolean NOT NULL DEFAULT true,
    category_id  uuid NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    created_at   timestamptz NOT NULL DEFAULT now(),
    updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_products_category_id ON products(category_id);

-- +goose Down
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
