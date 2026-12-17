-- Custom kits saved at checkout. Tip4Serv custom fields need a paid Tip4Serv
-- plan, so the kit's contents can't travel with the payment. The site saves
-- the kit here first and the payment webhook matches it back by the buyer's
-- Discord ID and the amount paid. Does not modify existing tables.
CREATE TABLE IF NOT EXISTS public.custom_kit_checkouts (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    discord_id TEXT NOT NULL,
    player_name TEXT,
    draft JSONB NOT NULL,
    plan TEXT NOT NULL CHECK (plan IN ('monthly', 'lifetime')),
    price NUMERIC(12, 2) NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid')),
    payment_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    paid_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_custom_kit_checkouts_pending
ON public.custom_kit_checkouts (discord_id, status, created_at DESC);
