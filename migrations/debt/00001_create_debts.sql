-- +goose Up
CREATE TABLE debts (
    id               uuid PRIMARY KEY,
    user_phone       varchar(20) NOT NULL,
    customer_name    varchar(200) NOT NULL,
    customer_phone   varchar(20) NOT NULL,
    amount           double precision NOT NULL DEFAULT 0 CHECK (amount > 0),
    remaining_amount double precision NOT NULL DEFAULT 0 CHECK (remaining_amount >= 0 AND remaining_amount <= amount),
    due_date         date NOT NULL,
    reason           varchar(255),
    status           varchar(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paid')),
    paid_at          timestamptz,
    created_at       timestamptz NOT NULL DEFAULT now(),
    updated_at       timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_debts_user_phone ON debts(user_phone);
CREATE INDEX idx_debts_status ON debts(status);
CREATE INDEX idx_debts_created_at ON debts(created_at);

CREATE TABLE debt_payments (
    id                     uuid PRIMARY KEY,
    debt_id                uuid NOT NULL REFERENCES debts(id) ON DELETE RESTRICT,
    amount                 double precision NOT NULL DEFAULT 0 CHECK (amount > 0),
    metode                 varchar(20) NOT NULL CHECK (metode IN ('cash', 'qris')),
    status                 varchar(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled', 'expired', 'failed')),
    reason                 varchar(255),
    gateway_provider       varchar(30),
    gateway_transaction_id varchar(100),
    gateway_status         varchar(30),
    qr_string              text,
    qr_image_url           text,
    expires_at             timestamptz,
    paid_at                timestamptz,
    created_at             timestamptz NOT NULL DEFAULT now(),
    updated_at             timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_debt_payments_debt_id ON debt_payments(debt_id);
CREATE INDEX idx_debt_payments_created_at ON debt_payments(created_at);
CREATE UNIQUE INDEX idx_debt_payments_one_pending_per_debt
    ON debt_payments(debt_id) WHERE status = 'pending';

-- +goose Down
DROP TABLE IF EXISTS debt_payments;
DROP TABLE IF EXISTS debts;
