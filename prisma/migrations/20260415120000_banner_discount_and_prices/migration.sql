-- Optional hero discount badge + optional list/sale amounts (side cards & main hero)
ALTER TABLE "banners" ADD COLUMN "sale_price" TEXT;
ALTER TABLE "banners" ADD COLUMN "original_price" TEXT;
ALTER TABLE "banners" ADD COLUMN "discount_primary" TEXT;
ALTER TABLE "banners" ADD COLUMN "discount_line1" TEXT;
ALTER TABLE "banners" ADD COLUMN "discount_line2" TEXT;
