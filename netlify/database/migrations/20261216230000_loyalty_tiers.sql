-- Loyalty tiers: remembers the highest tier each player has been announced
-- for in Discord, so a tier-up is only posted once. Does not modify
-- existing tables.
CREATE TABLE IF NOT EXISTS public.loyalty_tier_progress (
    customer_key TEXT PRIMARY KEY,
    discord_id TEXT NOT NULL,
    highest_tier SMALLINT NOT NULL DEFAULT 0 CHECK (highest_tier >= 0),
    last_payment_id TEXT,
    announced_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
