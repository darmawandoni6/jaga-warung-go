-- +goose Up
CREATE TABLE orders (
    id         uuid PRIMARY KEY,
    user_phone varchar(20) NOT NULL,
    status     varchar(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_payment', 'paid')),
    total      double precision NOT NULL DEFAULT 0 CHECK (total >= 0),
    paid_at    timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_user_phone ON orders(user_phone);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);

CREATE TABLE order_items (
    id           uuid PRIMARY KEY,
    order_id     uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id   uuid NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    product_name varchar(200) NOT NULL,
    jumlah       integer NOT NULL CHECK (jumlah > 0),
    harga_satuan double precision NOT NULL CHECK (harga_satuan >= 0),
    subtotal     double precision NOT NULL CHECK (subtotal >= 0),
    created_at   timestamptz NOT NULL DEFAULT now(),
    updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);

CREATE TABLE payments (
    id         uuid PRIMARY KEY,
    order_id   uuid NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
    metode     varchar(20) NOT NULL CHECK (metode IN ('cash', 'qris')),
    status     varchar(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
    jumlah     double precision NOT NULL DEFAULT 0 CHECK (jumlah >= 0),
    paid_at    timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE UNIQUE INDEX idx_payments_one_pending_per_order ON payments(order_id) WHERE status = 'pending';

-- +goose Down
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
