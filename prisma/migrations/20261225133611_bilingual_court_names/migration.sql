/*
  Warnings:

  - You are about to drop the column `CourtName` on the `Court` table. All the data in the column will be lost.
  - You are about to drop the column `DistrictName` on the `District` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[CourtNameAr]` on the table `Court` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[CourtNameEn]` on the table `Court` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[DistrictNameAr]` on the table `District` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[DistrictNameEn]` on the table `District` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `CourtNameAr` to the `Court` table without a default value. This is not possible if the table is not empty.
  - Added the required column `DistrictNameAr` to the `District` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Court_CourtName_key";

-- DropIndex
DROP INDEX "District_DistrictName_key";

-- AlterTable
ALTER TABLE "Court" DROP COLUMN "CourtName",
ADD COLUMN     "CourtNameAr" TEXT NOT NULL,
ADD COLUMN     "CourtNameEn" TEXT;

-- AlterTable
ALTER TABLE "District" DROP COLUMN "DistrictName",
ADD COLUMN     "DistrictNameAr" TEXT NOT NULL,
ADD COLUMN     "DistrictNameEn" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Court_CourtNameAr_key" ON "Court"("CourtNameAr");

-- CreateIndex
CREATE UNIQUE INDEX "Court_CourtNameEn_key" ON "Court"("CourtNameEn");

-- CreateIndex
CREATE UNIQUE INDEX "District_DistrictNameAr_key" ON "District"("DistrictNameAr");

-- CreateIndex
CREATE UNIQUE INDEX "District_DistrictNameEn_key" ON "District"("DistrictNameEn");
