-- RustySpoons Prize Spins: Elitekit and VIP prize pools
-- Rolls forward from 20261213180000_prize_spins_schema_v2 (already applied).
-- Adds tier, kit type and Tip4Serv product link to the prize catalogue,
-- retires the placeholder weapon/resource prizes and publishes three tiers
-- of Elitekit / VIP prizes (a mix of lifetime and one-time kits).

ALTER TABLE public.prize_spin_prizes
    ADD COLUMN IF NOT EXISTS tier SMALLINT NOT NULL DEFAULT 1
        CHECK (tier BETWEEN 1 AND 3);

ALTER TABLE public.prize_spin_prizes
    ADD COLUMN IF NOT EXISTS kit_type TEXT
        CHECK (kit_type IN ('lifetime', 'one_time'));

ALTER TABLE public.prize_spin_prizes
    ADD COLUMN IF NOT EXISTS product_id INTEGER;

-- Retire the placeholder prizes. Rows are kept (not deleted) so any
-- historical spin results that reference them stay valid.
UPDATE public.prize_spin_prizes SET active = FALSE;

INSERT INTO public.prize_spin_prizes
    (prize_id, prize_name, rarity, standard_odds, boosted_odds,
     display_order, tier, kit_type, product_id)
VALUES
    ('t1_elitekit22_one_time', 'ELITEKIT22 - ONE-TIME', 'common', 8, 5, 1, 1, 'one_time', 61),
    ('t1_elitekit16_one_time', 'ELITEKIT16 - ONE-TIME', 'common', 7, 5, 2, 1, 'one_time', 55),
    ('t1_elitekit6_one_time', 'ELITEKIT6 - ONE-TIME', 'common', 7, 6, 3, 1, 'one_time', 45),
    ('t1_elitekit7_one_time', 'ELITEKIT7 - ONE-TIME', 'uncommon', 9, 8, 4, 1, 'one_time', 46),
    ('t1_elitekit3_one_time', 'ELITEKIT3 - ONE-TIME', 'uncommon', 9, 8, 5, 1, 'one_time', 42),
    ('t1_vipkit_queue_skip_one_time', 'VIPKIT & Queue Skip - ONE-TIME', 'uncommon', 9, 8, 6, 1, 'one_time', 39),
    ('t1_elitekit4_one_time', 'ELITEKIT4 - ONE-TIME', 'rare', 10, 11, 7, 1, 'one_time', 43),
    ('t1_elitekit5_one_time', 'ELITEKIT5 - ONE-TIME', 'rare', 9, 9, 8, 1, 'one_time', 44),
    ('t1_elitekit10_one_time', 'ELITEKIT10 - ONE-TIME', 'rare', 10, 11, 9, 1, 'one_time', 49),
    ('t1_elitekit22_lifetime', 'ELITEKIT22 - LIFETIME', 'epic', 6, 7, 10, 1, 'lifetime', 61),
    ('t1_elitekit16_lifetime', 'ELITEKIT16 - LIFETIME', 'epic', 6, 7, 11, 1, 'lifetime', 55),
    ('t1_elitekit17_one_time', 'ELITEKIT17 - ONE-TIME', 'epic', 5, 7, 12, 1, 'one_time', 56),
    ('t1_vipkit_queue_skip_lifetime', 'VIPKIT & Queue Skip - LIFETIME', 'legendary', 2.5, 4, 13, 1, 'lifetime', 39),
    ('t1_elitekit1_lifetime', 'ELITEKIT1 - LIFETIME', 'legendary', 2.5, 4, 14, 1, 'lifetime', 40),
    ('t2_elitekit14_one_time', 'ELITEKIT14 - ONE-TIME', 'common', 8, 5, 101, 2, 'one_time', 53),
    ('t2_elitekit18_one_time', 'ELITEKIT18 - ONE-TIME', 'common', 7, 5, 102, 2, 'one_time', 57),
    ('t2_elitekit12_one_time', 'ELITEKIT12 - ONE-TIME', 'common', 7, 6, 103, 2, 'one_time', 51),
    ('t2_elitekit24_one_time', 'ELITEKIT24 - ONE-TIME', 'uncommon', 9, 8, 104, 2, 'one_time', 63),
    ('t2_elitekit15_one_time', 'ELITEKIT15 - ONE-TIME', 'uncommon', 9, 8, 105, 2, 'one_time', 54),
    ('t2_elitekit13_one_time', 'ELITEKIT13 - ONE-TIME', 'uncommon', 9, 8, 106, 2, 'one_time', 52),
    ('t2_elitekit8_one_time', 'ELITEKIT8 - ONE-TIME', 'rare', 10, 11, 107, 2, 'one_time', 47),
    ('t2_elitekit9_one_time', 'ELITEKIT9 - ONE-TIME', 'rare', 9, 9, 108, 2, 'one_time', 48),
    ('t2_elitekit26_one_time', 'ELITEKIT26 - ONE-TIME', 'rare', 10, 11, 109, 2, 'one_time', 65),
    ('t2_elitekit6_lifetime', 'ELITEKIT6 - LIFETIME', 'epic', 6, 7, 110, 2, 'lifetime', 45),
    ('t2_elitekit10_lifetime', 'ELITEKIT10 - LIFETIME', 'epic', 6, 7, 111, 2, 'lifetime', 49),
    ('t2_vipkit_queue_skip_lifetime', 'VIPKIT & Queue Skip - LIFETIME', 'epic', 5, 7, 112, 2, 'lifetime', 39),
    ('t2_elitekit12_lifetime', 'ELITEKIT12 - LIFETIME', 'legendary', 2.5, 4, 113, 2, 'lifetime', 51),
    ('t2_elitekit15_lifetime', 'ELITEKIT15 - LIFETIME', 'legendary', 2.5, 4, 114, 2, 'lifetime', 54),
    ('t3_elitekit23_one_time', 'ELITEKIT23 - ONE-TIME', 'common', 8, 5, 201, 3, 'one_time', 62),
    ('t3_elitekit25_one_time', 'ELITEKIT25 - ONE-TIME', 'common', 7, 5, 202, 3, 'one_time', 64),
    ('t3_elitekit19_one_time', 'ELITEKIT19 - ONE-TIME', 'common', 7, 6, 203, 3, 'one_time', 58),
    ('t3_elitekit20_one_time', 'ELITEKIT20 - ONE-TIME', 'uncommon', 9, 8, 204, 3, 'one_time', 59),
    ('t3_elitekit29_one_time', 'ELITEKIT29 - ONE-TIME', 'uncommon', 9, 8, 205, 3, 'one_time', 68),
    ('t3_elitekit21_one_time', 'ELITEKIT21 - ONE-TIME', 'uncommon', 9, 8, 206, 3, 'one_time', 60),
    ('t3_elitekit11_one_time', 'ELITEKIT11 - ONE-TIME', 'rare', 10, 11, 207, 3, 'one_time', 50),
    ('t3_elitekit27_one_time', 'ELITEKIT27 - ONE-TIME', 'rare', 9, 9, 208, 3, 'one_time', 66),
    ('t3_elitekit28_one_time', 'ELITEKIT28 - ONE-TIME', 'rare', 10, 11, 209, 3, 'one_time', 67),
    ('t3_elitekit8_lifetime', 'ELITEKIT8 - LIFETIME', 'epic', 6, 7, 210, 3, 'lifetime', 47),
    ('t3_elitekit19_lifetime', 'ELITEKIT19 - LIFETIME', 'epic', 6, 7, 211, 3, 'lifetime', 58),
    ('t3_elitekit21_lifetime', 'ELITEKIT21 - LIFETIME', 'epic', 5, 7, 212, 3, 'lifetime', 60),
    ('t3_god_mode_kit_lifetime', 'GOD MODE KIT - LIFETIME', 'legendary', 2.5, 4, 213, 3, 'lifetime', 38),
    ('t3_elitekit30_lifetime', 'ELITEKIT30 - LIFETIME', 'legendary', 2.5, 4, 214, 3, 'lifetime', 69)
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

CREATE INDEX IF NOT EXISTS idx_prize_spin_prizes_tier_active
ON public.prize_spin_prizes (tier, active, display_order);

-- Verify the active odds total 100% for both schedules in every tier.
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
    LIMIT 1;

    IF bad_tier IS NOT NULL THEN
        RAISE EXCEPTION 'Prize odds for tier % must total 100%% on both schedules', bad_tier;
    END IF;

    IF (SELECT COUNT(DISTINCT tier) FROM public.prize_spin_prizes WHERE active) <> 3 THEN
        RAISE EXCEPTION 'Expected active prizes in all three tiers';
    END IF;
END $$;
