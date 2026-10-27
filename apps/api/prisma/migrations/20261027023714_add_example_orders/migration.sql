-- CreateTable
CREATE TABLE "ExampleProduct" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "stock" INTEGER NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ExampleProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExampleOrder" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "buyer" TEXT NOT NULL,
    "strategy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExampleOrder_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ExampleOrder_productId_idx" ON "ExampleOrder"("productId");

-- AddForeignKey
ALTER TABLE "ExampleOrder" ADD CONSTRAINT "ExampleOrder_productId_fkey" FOREIGN KEY ("productId") REFERENCES "ExampleProduct"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- The database itself refuses a negative stock: the last line of defence if application code ever gets the race wrong.
ALTER TABLE "ExampleProduct" ADD CONSTRAINT "ExampleProduct_stock_not_negative" CHECK ("stock" >= 0);
