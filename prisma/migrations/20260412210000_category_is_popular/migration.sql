-- AlterTable
ALTER TABLE "categories" ADD COLUMN "is_popular" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "categories_is_popular_idx" ON "categories"("is_popular");
