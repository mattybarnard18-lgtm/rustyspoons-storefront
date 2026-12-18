-- RustySpoons Prize Spins: paid spins and prize delivery through /claim.
-- Rolls forward from the earlier Prize Spins migrations (already applied).

-- 1. Spin orders. Created when the player checks out (status 'pending') and
--    marked paid when the Tip4Serv webhook arrives. Each paid order holds
--    `quantity` spins on one tier; spins_used counts the ones spent.
CREATE TABLE IF NOT EXISTS public.prize_spin_orders (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    discord_id TEXT NOT NULL,
    discord_name TEXT,
    player_name TEXT NOT NULL,
    tier SMALLINT NOT NULL CHECK (tier BETWEEN 1 AND 3),
    quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 20),
    unit_price NUMERIC(12, 2) NOT NULL,
    total NUMERIC(12, 2) NOT NULL,
    spins_used INTEGER NOT NULL DEFAULT 0 CHECK (spins_used >= 0),
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'paid', 'review', 'revoked')),
    status_reason TEXT,
    payment_id TEXT,
    mode TEXT,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (spins_used <= quantity)
);

CREATE INDEX IF NOT EXISTS idx_prize_spin_orders_discord
ON public.prize_spin_orders (discord_id, status, tier);

CREATE INDEX IF NOT EXISTS idx_prize_spin_orders_payment
ON public.prize_spin_orders (payment_id);

-- 2. Link each spin result to the order that paid for it.
ALTER TABLE public.prize_spin_results
    ADD COLUMN IF NOT EXISTS order_id BIGINT REFERENCES public.prize_spin_orders(id);

ALTER TABLE public.prize_spin_results
    ADD COLUMN IF NOT EXISTS tier SMALLINT;

CREATE INDEX IF NOT EXISTS idx_prize_spin_results_order
ON public.prize_spin_results (order_id);

-- 3. Delivery details for /claim.
--    method: 'items' (given in game over RCON), 'role' (Discord role for a
--    lifetime kit) or 'staff' (one-time kits and kit timer resets).
--    Status 'staff' means the player has been told to open a ticket.
ALTER TABLE public.prize_spin_deliveries
    ADD COLUMN IF NOT EXISTS discord_id TEXT;

ALTER TABLE public.prize_spin_deliveries
    ADD COLUMN IF NOT EXISTS player_name TEXT;

ALTER TABLE public.prize_spin_deliveries
    ADD COLUMN IF NOT EXISTS method TEXT
        CHECK (method IN ('items', 'role', 'staff'));

ALTER TABLE public.prize_spin_deliveries
    ADD COLUMN IF NOT EXISTS win_code TEXT;

ALTER TABLE public.prize_spin_deliveries
    DROP CONSTRAINT IF EXISTS prize_spin_deliveries_delivery_status_check;

ALTER TABLE public.prize_spin_deliveries
    ADD CONSTRAINT prize_spin_deliveries_delivery_status_check
    CHECK (delivery_status IN ('pending', 'processing', 'delivered', 'failed', 'staff', 'revoked'));

CREATE INDEX IF NOT EXISTS idx_prize_spin_deliveries_discord
ON public.prize_spin_deliveries (discord_id, delivery_status);

CREATE UNIQUE INDEX IF NOT EXISTS idx_prize_spin_deliveries_win_code
ON public.prize_spin_deliveries (win_code);

-- 4. Turn Prize Spins on.
UPDATE public.prize_spin_config SET enabled = TRUE, updated_at = NOW() WHERE id = 1;
