-- RustySpoons Prize Spins: add Item Store items to the prize pools
-- Rolls forward from 20261213190000_prize_spins_elitekit_prizes (already applied).
-- Each tier gains five Item Store prizes (resources, raid items and the
-- kit timer reset). Item prizes have no kit type. The Elitekit odds are
-- rebalanced so every tier still totals 100% on both schedules.

-- 1. Rebalance the existing Elitekit / VIP prizes and space out display order.
UPDATE public.prize_spin_prizes AS p
SET standard_odds = v.standard_odds,
    boosted_odds = v.boosted_odds,
    display_order = v.display_order
FROM (VALUES
    (1, 1, 5, 3, 10),
    (1, 2, 4, 3, 20),
    (1, 3, 4, 4, 30),
    (1, 4, 6, 6, 40),
    (1, 5, 6, 6, 50),
    (1, 6, 6, 6, 60),
    (1, 7, 7, 8, 70),
    (1, 8, 6, 7, 80),
    (1, 9, 7, 8, 90),
    (1, 10, 5, 6, 100),
    (1, 11, 5, 6, 110),
    (1, 12, 4, 7, 120),
    (1, 13, 2.5, 4, 130),
    (1, 14, 2.5, 4, 140),
    (2, 101, 5, 3, 1010),
    (2, 102, 4, 3, 1020),
    (2, 103, 4, 4, 1030),
    (2, 104, 6, 6, 1040),
    (2, 105, 6, 6, 1050),
    (2, 106, 6, 6, 1060),
    (2, 107, 7, 8, 1070),
    (2, 108, 6, 7, 1080),
    (2, 109, 7, 8, 1090),
    (2, 110, 5, 6, 1100),
    (2, 111, 5, 6, 1110),
    (2, 112, 4, 7, 1120),
    (2, 113, 2.5, 4, 1130),
    (2, 114, 2.5, 4, 1140),
    (3, 201, 5, 3, 2010),
    (3, 202, 4, 3, 2020),
    (3, 203, 4, 4, 2030),
    (3, 204, 6, 6, 2040),
    (3, 205, 6, 6, 2050),
    (3, 206, 6, 6, 2060),
    (3, 207, 7, 8, 2070),
    (3, 208, 6, 7, 2080),
    (3, 209, 7, 8, 2090),
    (3, 210, 5, 6, 2100),
    (3, 211, 5, 6, 2110),
    (3, 212, 4, 7, 2120),
    (3, 213, 2.5, 4, 2130),
    (3, 214, 2.5, 4, 2140)
) AS v(tier, old_order, standard_odds, boosted_odds, display_order)
WHERE p.active
  AND p.tier = v.tier
  AND p.display_order = v.old_order;

-- 2. Add the Item Store prizes.
INSERT INTO public.prize_spin_prizes
    (prize_id, prize_name, rarity, standard_odds, boosted_odds,
     display_order, tier, kit_type, product_id)
VALUES
    ('t1_item_supply_signal', '1x Supply Signal', 'common', 7, 5, 31, 1, NULL, 70),
    ('t1_item_wood', '500k Wood', 'common', 7, 5, 32, 1, NULL, 75),
    ('t1_item_stones', '500k Stones', 'common', 6, 4, 33, 1, NULL, 77),
    ('t1_item_metal_frags', '500k Metal Fragments', 'uncommon', 5, 4, 61, 1, NULL, 78),
    ('t1_item_test_generator', '1x Test Generator', 'uncommon', 5, 4, 62, 1, NULL, 71),
    ('t2_item_metal_frags', '500k Metal Fragments', 'common', 7, 5, 1031, 2, NULL, 78),
    ('t2_item_test_generator', '1x Test Generator', 'common', 7, 5, 1032, 2, NULL, 71),
    ('t2_item_hqm', '75k High Quality Metal', 'common', 6, 4, 1033, 2, NULL, 76),
    ('t2_item_kit_timers_reset', 'ALL KIT TIMERS RESET', 'uncommon', 5, 4, 1061, 2, NULL, 72),
    ('t2_item_c4', '25x Timed Explosive Charge', 'uncommon', 5, 4, 1062, 2, NULL, 74),
    ('t3_item_hqm', '75k High Quality Metal', 'common', 7, 5, 2031, 3, NULL, 76),
    ('t3_item_test_generator', '1x Test Generator', 'common', 7, 5, 2032, 3, NULL, 71),
    ('t3_item_kit_timers_reset', 'ALL KIT TIMERS RESET', 'common', 6, 4, 2033, 3, NULL, 72),
    ('t3_item_c4', '25x Timed Explosive Charge', 'uncommon', 5, 4, 2061, 3, NULL, 74),
    ('t3_item_rockets', '50x Rockets', 'uncommon', 5, 4, 2062, 3, NULL, 73)
ON CONFLICT (prize_id) DO UPDATE SET
    prize_name = EXCLUDED.prize_name,
    rarity = EXCLUDED.rarity,
    standard_odds = EXCLUDED.standard_odds,
    boosted_odds = EXCLUDED.boosted_odds,
    display_order = EXCLUDED.display_order,
    tier = EXCLUDED.tier,
    kit_type = EXCLUDED.kit_type,
    product_id = EXCLUDED.product_id,
    active = TRUE;

-- 3. Verify the active odds still total 100% for both schedules in every tier.
DO $$
DECLARE
    bad_tier SMALLINT;
BEGIN
    SELECT tier INTO bad_tier
    FROM public.prize_spin_prizes
    WHERE active
    GROUP BY tier
    HAVING ROUND(SUM(standard_odds), 4) <> 100
        OR ROUND(SUM(boosted_odds), 4) <> 100
        OR COUNT(*) <> 19
    LIMIT 1;

    IF bad_tier IS NOT NULL THEN
        RAISE EXCEPTION 'Prize pool for tier % must have 19 prizes totalling 100%% on both schedules', bad_tier;
    END IF;
END $$;
