-- Group CSV-imported rows into one product + variants (brand + model + family title)
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "variant_group_key" TEXT;

CREATE INDEX IF NOT EXISTS "products_variant_group_key_idx" ON "products" ("variant_group_key");
