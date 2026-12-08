-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "address" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "announced" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "imageUrl" TEXT,
ADD COLUMN     "published" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "updatedAt" DROP DEFAULT;
