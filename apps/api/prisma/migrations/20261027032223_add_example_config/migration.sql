-- AlterTable
ALTER TABLE "ExampleProduct" ADD COLUMN     "buyers" INTEGER NOT NULL DEFAULT 5,
ADD COLUMN     "strategy" TEXT NOT NULL DEFAULT 'naive';
