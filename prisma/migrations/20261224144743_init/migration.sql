-- CreateEnum
CREATE TYPE "Role" AS ENUM ('PA', 'LAWYER', 'ADMIN');

-- CreateEnum
CREATE TYPE "CompanyType" AS ENUM ('SAL', 'SARL', 'GENERAL_PARTNERSHIP', 'LIMITED_PARTNERSHIP', 'PARTNERSHIP_LIMITED_BY_SHARES', 'HOLDING', 'OFFSHORE', 'SOLE_PROPRIETORSHIP', 'CIVIL_COMPANY', 'FOREIGN_BRANCH', 'OTHER');

-- CreateEnum
CREATE TYPE "CompanyStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'UNDER_LIQUIDATION', 'DISSOLVED', 'STRUCK_OFF');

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
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sessionVersion" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Client" (
    "clientID" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "DOB" DATE,
    "job" TEXT,
    "phone_number1" TEXT NOT NULL,
    "phone_number2" TEXT,
    "email" TEXT,
    "Address1" TEXT,
    "Address2" TEXT,
    "Remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdBy" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3),
    "updatedBy" TEXT,

    CONSTRAINT "Client_pkey" PRIMARY KEY ("clientID")
);

-- CreateTable
CREATE TABLE "Company" (
    "CompanyID" TEXT NOT NULL,
    "CompanyName" TEXT NOT NULL,
    "AdditionalName" TEXT,
    "Address" TEXT,
    "Type" "CompanyType" NOT NULL,
    "Status" "CompanyStatus",
    "CommercialRegistryNumber" TEXT NOT NULL,
    "FinancialNumber" TEXT,
    "RegistrationPlace" TEXT,
    "DateOfEstablishment" DATE,
    "CompanyDuration" TEXT,
    "MainActivity" TEXT,
    "Capital" DECIMAL(65,30),
    "SignatureAuthority" TEXT,
    "CompanyLawyer" TEXT,
    "Notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdBy" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3),
    "updatedBy" TEXT,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("CompanyID")
);

-- CreateTable
CREATE TABLE "CompanyShareholder" (
    "CompanyShareholderID" SERIAL NOT NULL,
    "CompanyID" TEXT NOT NULL,
    "PersonName" TEXT NOT NULL,
    "PhoneNumber" TEXT,
    "NumberOfShares" INTEGER,

    CONSTRAINT "CompanyShareholder_pkey" PRIMARY KEY ("CompanyShareholderID")
);

-- CreateTable
CREATE TABLE "Case" (
    "CaseID" TEXT NOT NULL,
    "CaseSubject" TEXT NOT NULL,
    "CaseType" "CaseType" NOT NULL,
    "Standing" "Standing" NOT NULL,
    "CaseStatus" "CaseStatus" NOT NULL,
    "CaseOpening" DATE NOT NULL,
    "CaseClosing" DATE,
    "POANumber" TEXT,
    "POANature" TEXT,
    "CaseDescription" TEXT,
    "Remarks" TEXT,
    "AssignedLawyerId" TEXT,
    "clientID" TEXT,
    "CompanyID" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdBy" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3),
    "updatedBy" TEXT,

    CONSTRAINT "Case_pkey" PRIMARY KEY ("CaseID")
);

-- CreateTable
CREATE TABLE "CaseParty" (
    "partyID" TEXT NOT NULL,
    "Name" TEXT NOT NULL,
    "Standing" "Standing" NOT NULL,
    "Remarks" TEXT,
    "CaseID" TEXT NOT NULL,

    CONSTRAINT "CaseParty_pkey" PRIMARY KEY ("partyID")
);

-- CreateTable
CREATE TABLE "CaseProceeding" (
    "ProceedingID" TEXT NOT NULL,
    "CaseID" TEXT NOT NULL,
    "OfficialCaseNumber" TEXT,
    "CourtID" INTEGER,
    "CourtDegree" "CourtDegree",
    "JudgeRoom" TEXT,
    "JudgeName" TEXT,
    "ProceedingStatus" "ProceedingStatus" NOT NULL DEFAULT 'NEW',
    "ProceedingOpening" DATE NOT NULL,
    "ProceedingClosing" DATE,
    "TransitionType" "TransitionType" NOT NULL,
    "TransitionReason" TEXT,
    "Outcome" TEXT,
    "Remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdBy" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3),
    "updatedBy" TEXT,

    CONSTRAINT "CaseProceeding_pkey" PRIMARY KEY ("ProceedingID")
);

-- CreateTable
CREATE TABLE "CaseSession" (
    "sessionID" TEXT NOT NULL,
    "Summary" TEXT,
    "SessionDate" TIMESTAMP(3) NOT NULL,
    "ProceedingID" TEXT NOT NULL,

    CONSTRAINT "CaseSession_pkey" PRIMARY KEY ("sessionID")
);

-- CreateTable
CREATE TABLE "District" (
    "DistrictID" SERIAL NOT NULL,
    "DistrictName" TEXT NOT NULL,

    CONSTRAINT "District_pkey" PRIMARY KEY ("DistrictID")
);

-- CreateTable
CREATE TABLE "Court" (
    "CourtID" SERIAL NOT NULL,
    "CourtName" TEXT NOT NULL,
    "DistrictID" INTEGER NOT NULL,

    CONSTRAINT "Court_pkey" PRIMARY KEY ("CourtID")
);

-- CreateTable
CREATE TABLE "Document" (
    "DocumentID" TEXT NOT NULL,
    "DocumentCategory" "DocumentCategory",
    "Description" TEXT,
    "FileName" TEXT NOT NULL,
    "StorageKey" TEXT NOT NULL,
    "ContentType" TEXT NOT NULL,
    "FileSizeBytes" BIGINT NOT NULL,
    "ClientID" TEXT,
    "CompanyID" TEXT,
    "CaseID" TEXT,
    "UploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UploadedBy" TEXT NOT NULL,

    CONSTRAINT "Document_pkey" PRIMARY KEY ("DocumentID")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX "Client_email_key" ON "Client"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Company_CommercialRegistryNumber_key" ON "Company"("CommercialRegistryNumber");

-- CreateIndex
CREATE INDEX "Case_AssignedLawyerId_idx" ON "Case"("AssignedLawyerId");

-- CreateIndex
CREATE INDEX "Case_clientID_idx" ON "Case"("clientID");

-- CreateIndex
CREATE INDEX "Case_CompanyID_idx" ON "Case"("CompanyID");

-- CreateIndex
CREATE INDEX "CaseProceeding_CaseID_idx" ON "CaseProceeding"("CaseID");

-- CreateIndex
CREATE UNIQUE INDEX "CaseProceeding_CourtID_OfficialCaseNumber_key" ON "CaseProceeding"("CourtID", "OfficialCaseNumber");

-- CreateIndex
CREATE INDEX "CaseSession_ProceedingID_idx" ON "CaseSession"("ProceedingID");

-- CreateIndex
CREATE INDEX "CaseSession_SessionDate_idx" ON "CaseSession"("SessionDate");

-- CreateIndex
CREATE UNIQUE INDEX "District_DistrictName_key" ON "District"("DistrictName");

-- CreateIndex
CREATE UNIQUE INDEX "Court_CourtName_key" ON "Court"("CourtName");

-- CreateIndex
CREATE UNIQUE INDEX "Document_StorageKey_key" ON "Document"("StorageKey");

-- CreateIndex
CREATE INDEX "Document_ClientID_idx" ON "Document"("ClientID");

-- CreateIndex
CREATE INDEX "Document_CompanyID_idx" ON "Document"("CompanyID");

-- CreateIndex
CREATE INDEX "Document_CaseID_idx" ON "Document"("CaseID");

-- AddForeignKey
ALTER TABLE "Client" ADD CONSTRAINT "Client_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Client" ADD CONSTRAINT "Client_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Company" ADD CONSTRAINT "Company_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Company" ADD CONSTRAINT "Company_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompanyShareholder" ADD CONSTRAINT "CompanyShareholder_CompanyID_fkey" FOREIGN KEY ("CompanyID") REFERENCES "Company"("CompanyID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Case" ADD CONSTRAINT "Case_AssignedLawyerId_fkey" FOREIGN KEY ("AssignedLawyerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Case" ADD CONSTRAINT "Case_clientID_fkey" FOREIGN KEY ("clientID") REFERENCES "Client"("clientID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Case" ADD CONSTRAINT "Case_CompanyID_fkey" FOREIGN KEY ("CompanyID") REFERENCES "Company"("CompanyID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Case" ADD CONSTRAINT "Case_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Case" ADD CONSTRAINT "Case_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseParty" ADD CONSTRAINT "CaseParty_CaseID_fkey" FOREIGN KEY ("CaseID") REFERENCES "Case"("CaseID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseProceeding" ADD CONSTRAINT "CaseProceeding_CaseID_fkey" FOREIGN KEY ("CaseID") REFERENCES "Case"("CaseID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseProceeding" ADD CONSTRAINT "CaseProceeding_CourtID_fkey" FOREIGN KEY ("CourtID") REFERENCES "Court"("CourtID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseProceeding" ADD CONSTRAINT "CaseProceeding_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseProceeding" ADD CONSTRAINT "CaseProceeding_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaseSession" ADD CONSTRAINT "CaseSession_ProceedingID_fkey" FOREIGN KEY ("ProceedingID") REFERENCES "CaseProceeding"("ProceedingID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Court" ADD CONSTRAINT "Court_DistrictID_fkey" FOREIGN KEY ("DistrictID") REFERENCES "District"("DistrictID") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_ClientID_fkey" FOREIGN KEY ("ClientID") REFERENCES "Client"("clientID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_CompanyID_fkey" FOREIGN KEY ("CompanyID") REFERENCES "Company"("CompanyID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_CaseID_fkey" FOREIGN KEY ("CaseID") REFERENCES "Case"("CaseID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_UploadedBy_fkey" FOREIGN KEY ("UploadedBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

---Checks----
ALTER TABLE "Case" ADD CONSTRAINT "CK_Cases_ClientOrCompany"
  CHECK (num_nonnulls("clientID", "CompanyID") = 1);

ALTER TABLE "Document" ADD CONSTRAINT "CK_Documents_OneOwner"
  CHECK (num_nonnulls("ClientID", "CompanyID", "CaseID") = 1);

ALTER TABLE "CaseProceeding" ADD CONSTRAINT "CK_Proceeding_Dates"
  CHECK ("ProceedingClosing" >= "ProceedingOpening");

CREATE UNIQUE INDEX "UQ_CaseProceedings_OneOpen" ON "CaseProceeding" ("CaseID")
  WHERE "ProceedingStatus" NOT IN ('CLOSED', 'RESOLVED');