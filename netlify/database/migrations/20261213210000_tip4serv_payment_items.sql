-- Store which products were bought in each Tip4Serv payment, so the
-- "just bought" popup can show the item name. Each element is
-- {"product_id": number|null, "name": text, "quantity": int}.
ALTER TABLE public.tip4serv_payments
    ADD COLUMN IF NOT EXISTS items JSONB NOT NULL DEFAULT '[]'::jsonb;
