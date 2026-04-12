-- CreateTable
CREATE TABLE "product_offers" (
    "id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "discount_type" TEXT NOT NULL,
    "percent_off" DECIMAL(5,2),
    "sale_price" DECIMAL(10,2),
    "starts_at" TIMESTAMP(3),
    "ends_at" TIMESTAMP(3),
    "title" VARCHAR(160),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_offers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "product_offers_product_id_key" ON "product_offers"("product_id");

-- CreateIndex
CREATE INDEX "product_offers_is_active_sort_order_idx" ON "product_offers"("is_active", "sort_order");

-- AddForeignKey
ALTER TABLE "product_offers" ADD CONSTRAINT "product_offers_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
