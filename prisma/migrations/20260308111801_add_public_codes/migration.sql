/*
  Warnings:

  - A unique constraint covering the columns `[recordCode]` on the table `MedicalRecord` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[patientCode]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "MedicalRecord" ADD COLUMN     "recordCode" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "patientCode" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "MedicalRecord_recordCode_key" ON "MedicalRecord"("recordCode");

-- CreateIndex
CREATE UNIQUE INDEX "User_patientCode_key" ON "User"("patientCode");
