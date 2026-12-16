-- Custom kit builder orders, delivered in game through the Discord bot's
-- claim command. Does not modify existing tables.

-- One row per kit a player owns. Monthly kits expire unless renewed;
-- lifetime kits have no expiry.
CREATE TABLE IF NOT EXISTS public.custom_kit_entitlements (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    entitlement_key TEXT NOT NULL UNIQUE,
    discord_id TEXT,
    player_name TEXT,
    steam_id TEXT,
    kit_name TEXT NOT NULL,
    plan TEXT NOT NULL CHECK (plan IN ('monthly', 'lifetime')),
    cooldown_hours INTEGER NOT NULL CHECK (cooldown_hours > 0),
    layout JSONB NOT NULL,
    items JSONB NOT NULL,
    expected_price NUMERIC(12, 2) NOT NULL,
    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'review', 'revoked')),
    status_reason TEXT,
    expires_at TIMESTAMPTZ,
    mode TEXT NOT NULL DEFAULT 'live',
    last_payment_id TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_custom_kit_entitlements_discord
ON public.custom_kit_entitlements (discord_id);

CREATE INDEX IF NOT EXISTS idx_custom_kit_entitlements_player
ON public.custom_kit_entitlements (LOWER(player_name));

-- Which Tip4Serv payments paid for which kit (first purchase and renewals).
CREATE TABLE IF NOT EXISTS public.custom_kit_payments (
    payment_id TEXT NOT NULL,
    line_index INTEGER NOT NULL,
    entitlement_id BIGINT NOT NULL
        REFERENCES public.custom_kit_entitlements(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (payment_id, line_index)
);

CREATE INDEX IF NOT EXISTS idx_custom_kit_payments_entitlement
ON public.custom_kit_payments (entitlement_id);

-- Each time the bot hands a kit out in game.
CREATE TABLE IF NOT EXISTS public.custom_kit_claims (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    entitlement_id BIGINT NOT NULL
        REFERENCES public.custom_kit_entitlements(id),
    player_name TEXT NOT NULL,
    commands JSONB NOT NULL,
    status TEXT NOT NULL DEFAULT 'issued'
        CHECK (status IN ('issued', 'delivered', 'failed')),
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_custom_kit_claims_entitlement
ON public.custom_kit_claims (entitlement_id, created_at DESC);
