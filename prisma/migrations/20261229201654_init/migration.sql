-- CreateEnum
CREATE TYPE "Role" AS ENUM ('PA', 'LAWYER', 'ADMIN');

-- CreateEnum
CREATE TYPE "CompanyType" AS ENUM ('SAL', 'SARL', 'GENERAL_PARTNERSHIP', 'LIMITED_PARTNERSHIP', 'PARTNERSHIP_LIMITED_BY_SHARES', 'HOLDING', 'OFFSHORE', 'SOLE_PROPRIETORSHIP', 'CIVIL_COMPANY', 'FOREIGN_BRANCH', 'OTHER');

-- CreateEnum
CREATE TYPE "CompanyStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'UNDER_LIQUIDATION', 'DISSOLVED', 'STRUCK_OFF');

-- CreateEnum
CREATE TYPE "Currency" AS ENUM ('LBP', 'USD', 'EUR');

-- CreateEnum
CREATE TYPE "CaseType" AS ENUM ('CIVIL', 'CRIMINAL', 'COMMERCIAL', 'SHARIA', 'ADMINISTRATIVE', 'PERSONAL_STATUS', 'CONSTITUTIONAL', 'CUSTOMS', 'FINANCIAL', 'LABOR', 'ENFORCEMENT', 'ARBITRATION', 'MISCELLANEOUS');

-- CreateEnum
CREATE TYPE "Standing" AS ENUM ('PLAINTIFF', 'DEFENDANT', 'OPPOSING_PARTY');

-- CreateEnum
CREATE TYPE "CaseStatus" AS ENUM ('ACTIVE', 'PAUSED', 'CLOSED');

-- CreateEnum
CREATE TYPE "ProceedingStatus" AS ENUM ('NEW', 'IN_PROGRESS', 'PENDING', 'FROZEN', 'CLOSED', 'RESOLVED');

-- CreateEnum
CREATE TYPE "TransitionType" AS ENUM ('INITIAL_FILING', 'COURT_TRANSFER', 'APPEAL', 'CASSATION', 'REMAND', 'OTHER');

-- CreateEnum
CREATE TYPE "CourtDegree" AS ENUM ('FIRST_INSTANCE', 'APPEAL', 'CASSATION', 'STATE_COUNCIL');

-- CreateEnum
CREATE TYPE "CapitalCurrency" AS ENUM ('USD', 'LBP', 'EUR');

-- CreateEnum
CREATE TYPE "DocumentCategory" AS ENUM ('POWER_OF_ATTORNEY', 'CONTRACT', 'IDENTITY', 'COMPANY_RECORDS', 'PLEADING', 'JUDGMENT', 'EVIDENCE', 'NOTIFICATION', 'CORRESPONDENCE', 'FINANCIAL', 'OTHER');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'LAWYER',
    "canWrite" BOOLEAN NOT NULL DEFAULT false,
    "canDelete" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sessionVersion" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Client" (
    "clientId" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "dob" DATE,
    "job" TEXT,
    "phoneNumber1" TEXT NOT NULL,
    "phoneNumber2" TEXT,
    "email" TEXT,
    "address1" TEXT,
    "address2" TEXT,
    "remarks" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdBy" TEXT NOT NULL,
    "updatedAt" TIMESTAMPTZ(3),
    "updatedBy" TEXT,

    CONSTRAINT "Client_pkey" PRIMARY KEY ("clientId")
);

-- CreateTable
CREATE TABLE "Company" (
    "companyId" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "additionalName" TEXT,
    "address" TEXT,
    "type" "CompanyType" NOT NULL,
    "status" "CompanyStatus",
    "commercialRegistryNumber" TEXT NOT NULL,
    "financialNumber" TEXT,
    "registrationPlace" TEXT,
    "dateOfEstablishment" DATE,
    "companyDuration" TEXT,
    "mainActivity" TEXT,
    "capital" DECIMAL(18,2),
    "capitalCurrency" "Currency",
    "signatureAuthority" TEXT,
    "companyLawyer" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdBy" TEXT NOT NULL,
    "updatedAt" TIMESTAMPTZ(3),
    "updatedBy" TEXT,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("companyId")
);

-- CreateTable
CREATE TABLE "CompanyShareholder" (
    "companyShareholderId" SERIAL NOT NULL,
    "companyId" TEXT NOT NULL,
    "personName" TEXT NOT NULL,
    "phoneNumber" TEXT,
    "numberOfShares" INTEGER,

    CONSTRAINT "CompanyShareholder_pkey" PRIMARY KEY ("companyShareholderId")
);

-- CreateTable
CREATE TABLE "Case" (
    "caseId" TEXT NOT NULL,
    "caseSubject" TEXT NOT NULL,
    "caseType" "CaseType" NOT NULL,
    "standing" "Standing" NOT NULL,
    "caseStatus" "CaseStatus" NOT NULL,
    "caseOpening" DATE NOT NULL,
    "caseClosing" DATE,
    "poaNumber" TEXT,
    "poaNature" TEXT,
    "caseDescription" TEXT,
    "remarks" TEXT,
    "assignedLawyerId" TEXT,
    "clientId" TEXT,
    "companyId" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdBy" TEXT NOT NULL,
    "updatedAt" TIMESTAMPTZ(3),
    "updatedBy" TEXT,

    CONSTRAINT "Case_pkey" PRIMARY KEY ("caseId")
);

-- CreateTable
CREATE TABLE "CaseParty" (
    "partyId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "standing" "Standing" NOT NULL,
    "remarks" TEXT,
    "caseId" TEXT NOT NULL,

    CONSTRAINT "CaseParty_pkey" PRIMARY KEY ("partyId")
);

-- CreateTable
CREATE TABLE "CaseProceeding" (
    "proceedingId" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "officialCaseNumber" TEXT,
    "courtId" INTEGER,
    "courtDegree" "CourtDegree",
    "judgeRoom" TEXT,
    "judgeName" TEXT,
    "proceedingStatus" "ProceedingStatus" NOT NULL DEFAULT 'NEW',
    "proceedingOpening" DATE NOT NULL,
    "proceedingClosing" DATE,
    "transitionType" "TransitionType" NOT NULL,
    "transitionReason" TEXT,
    "outcome" TEXT,
    "remarks" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdBy" TEXT NOT NULL,
    "updatedAt" TIMESTAMPTZ(3),
    "updatedBy" TEXT,

    CONSTRAINT "CaseProceeding_pkey" PRIMARY KEY ("proceedingId")
);

-- CreateTable
CREATE TABLE "CaseSession" (
    "sessionId" TEXT NOT NULL,
    "summary" TEXT,
    "sessionDate" TIMESTAMPTZ(3) NOT NULL,
    "proceedingId" TEXT NOT NULL,

    CONSTRAINT "CaseSession_pkey" PRIMARY KEY ("sessionId")
);

-- CreateTable
CREATE TABLE "District" (
    "districtId" SERIAL NOT NULL,
    "districtNameAr" TEXT NOT NULL,
    "districtNameEn" TEXT,

    CONSTRAINT "District_pkey" PRIMARY KEY ("districtId")
);

-- CreateTable
CREATE TABLE "Court" (
    "courtId" SERIAL NOT NULL,
    "courtNameAr" TEXT NOT NULL,
    "courtNameEn" TEXT,
    "districtId" INTEGER NOT NULL,

    CONSTRAINT "Court_pkey" PRIMARY KEY ("courtId")
);

-- CreateTable
CREATE TABLE "Document" (
    "documentId" TEXT NOT NULL,
    "documentCategory" "DocumentCategory",
    "description" TEXT,
    "fileName" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "fileSizeBytes" BIGINT NOT NULL,
    "clientId" TEXT,
    "companyId" TEXT,
    "caseId" TEXT,
    "uploadedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "uploadedBy" TEXT NOT NULL,

    CONSTRAINT "Document_pkey" PRIMARY KEY ("documentId")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Client_email_key" ON "Client"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Company_commercialRegistryNumber_key" ON "Company"("commercialRegistryNumber");

-- CreateIndex
CREATE INDEX "Case_assignedLawyerId_idx" ON "Case"("assignedLawyerId");

-- CreateIndex
CREATE INDEX "Case_clientId_idx" ON "Case"("clientId");

-- CreateIndex
CREATE INDEX "Case_companyId_idx" ON "Case"("companyId");

-- CreateIndex
CREATE INDEX "CaseProceeding_caseId_idx" ON "CaseProceeding"("caseId");

-- CreateIndex
CREATE UNIQUE INDEX "CaseProceeding_courtId_officialCaseNumber_key" ON "CaseProceeding"("courtId", "officialCaseNumber");

-- CreateIndex
CREATE INDEX "CaseSession_proceedingId_idx" ON "CaseSession"("proceedingId");

-- CreateIndex
CREATE INDEX "CaseSession_sessionDate_idx" ON "CaseSession"("sessionDate");

-- CreateIndex
CREATE UNIQUE INDEX "District_districtNameAr_key" ON "District"("districtNameAr");

-- CreateIndex
CREATE UNIQUE INDEX "District_districtNameEn_key" ON "District"("districtNameEn");

-- CreateIndex
CREATE UNIQUE INDEX "Court_courtNameAr_key" ON "Court"("courtNameAr");

-- CreateIndex
CREATE UNIQUE INDEX "Court_courtNameEn_key" ON "Court"("courtNameEn");

-- CreateIndex
CREATE UNIQUE INDEX "Document_storageKey_key" ON "Document"("storageKey");

-- CreateIndex
CREATE INDEX "Document_clientId_idx" ON "Document"("clientId");

-- CreateIndex
CREATE INDEX "Document_companyId_idx" ON "Document"("companyId");

-- CreateIndex
CREATE INDEX "Document_caseId_idx" ON "Document"("caseId");

-- AddForeignKey
ALTER TABLE "Client" ADD CONSTRAINT "Client_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Client" ADD CONSTRAINT "Client_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Company" ADD CONSTRAINT "Company_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Company" ADD CONSTRAINT "Company_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompanyShareholder" ADD CONSTRAINT "CompanyShareholder_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("companyId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Case" ADD CONSTRAINT "Case_assignedLawyerId_fkey" FOREIGN KEY ("assignedLawyerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Case" ADD CONSTRAINT "Case_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("clientId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Case" ADD CONSTRAINT "Case_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("companyId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Case" ADD CONSTRAINT "Case_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Case" ADD CONSTRAINT "Case_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseParty" ADD CONSTRAINT "CaseParty_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case"("caseId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseProceeding" ADD CONSTRAINT "CaseProceeding_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case"("caseId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseProceeding" ADD CONSTRAINT "CaseProceeding_courtId_fkey" FOREIGN KEY ("courtId") REFERENCES "Court"("courtId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseProceeding" ADD CONSTRAINT "CaseProceeding_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseProceeding" ADD CONSTRAINT "CaseProceeding_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseSession" ADD CONSTRAINT "CaseSession_proceedingId_fkey" FOREIGN KEY ("proceedingId") REFERENCES "CaseProceeding"("proceedingId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Court" ADD CONSTRAINT "Court_districtId_fkey" FOREIGN KEY ("districtId") REFERENCES "District"("districtId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client"("clientId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("companyId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case"("caseId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_uploadedBy_fkey" FOREIGN KEY ("uploadedBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


ALTER TABLE "Case" ADD CONSTRAINT "CK_Cases_ClientOrCompany"
  CHECK (num_nonnulls("clientId", "companyId") = 1);
ALTER TABLE "Case" ADD CONSTRAINT "CK_Cases_Dates"
  CHECK ("caseClosing" >= "caseOpening");
ALTER TABLE "Document" ADD CONSTRAINT "CK_Documents_OneOwner"
  CHECK (num_nonnulls("clientId", "companyId", "caseId") = 1);
ALTER TABLE "CaseProceeding" ADD CONSTRAINT "CK_Proceeding_Dates"
  CHECK ("proceedingClosing" >= "proceedingOpening");
ALTER TABLE "Company" ADD CONSTRAINT "CK_Company_CapitalCurrency"
  CHECK (("capital" IS NULL) = ("capitalCurrency" IS NULL));
CREATE UNIQUE INDEX "UQ_CaseProceedings_OneOpen" ON "CaseProceeding" ("caseId")
  WHERE "proceedingStatus" NOT IN ('CLOSED', 'RESOLVED');