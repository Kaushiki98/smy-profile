-- AlterTable
ALTER TABLE "rfqs" ADD COLUMN "micron_size" TEXT,
ADD COLUMN "quantity_unit" VARCHAR(8) NOT NULL DEFAULT 'MT';

-- CreateTable
CREATE TABLE "product_grades" (
    "id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "mesh_label" TEXT NOT NULL,
    "micron_approx" DECIMAL(10,2),
    "fineness" TEXT NOT NULL,
    "sieve_standard" TEXT,
    "packaging" TEXT,
    "minimum_order_mt" DECIMAL(14,3),
    "available_stock_mt" DECIMAL(14,3),
    "availability" TEXT NOT NULL DEFAULT 'ON_REQUEST',
    "image_url" TEXT,
    "image_alt" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_grades_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "product_grades_product_id_slug_key" ON "product_grades"("product_id", "slug");

-- CreateIndex
CREATE INDEX "product_grades_product_id_is_active_idx" ON "product_grades"("product_id", "is_active");

-- AddForeignKey
ALTER TABLE "product_grades" ADD CONSTRAINT "product_grades_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
