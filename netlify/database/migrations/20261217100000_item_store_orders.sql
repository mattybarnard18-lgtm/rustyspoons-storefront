-- Item Store orders: one-off purchases of custom kit builder items, delivered
-- once in game with /claim on Discord. Does not modify existing tables.

-- An order is created when the player checks out (status 'pending') and is
-- marked paid when the Tip4Serv payment webhook carries its order code.
CREATE TABLE IF NOT EXISTS public.item_store_orders (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_code TEXT NOT NULL UNIQUE,
    discord_id TEXT NOT NULL,
    discord_name TEXT,
    player_name TEXT NOT NULL,
    items JSONB NOT NULL,
    subtotal NUMERIC(12, 2) NOT NULL,
    discount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    total NUMERIC(12, 2) NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'paid', 'review', 'delivering', 'claimed', 'revoked')),
    status_reason TEXT,
    payment_id TEXT,
    mode TEXT,
    paid_at TIMESTAMPTZ,
    claimed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_item_store_orders_discord
ON public.item_store_orders (discord_id, status);

CREATE INDEX IF NOT EXISTS idx_item_store_orders_payment
ON public.item_store_orders (payment_id);

-- Each attempt to hand an order out in game.
CREATE TABLE IF NOT EXISTS public.item_store_claims (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES public.item_store_orders(id),
    player_name TEXT NOT NULL,
    commands JSONB NOT NULL,
    status TEXT NOT NULL DEFAULT 'issued'
        CHECK (status IN ('issued', 'delivered', 'partial', 'failed')),
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_item_store_claims_order
ON public.item_store_claims (order_id, created_at DESC);
