-- Owner feedback round 1 — service taxonomy + structured address + technician photo + service media
-- All changes are backward-compatible (enum renames preserve rows; new columns are nullable).

-- 1) ServiceType taxonomy
ALTER TYPE "ServiceType" RENAME VALUE 'Deep Clean / Chemical Wash' TO 'Pull-down / Deep Clean';
ALTER TYPE "ServiceType" RENAME VALUE 'Repair & Diagnostics' TO 'Repair';
ALTER TYPE "ServiceType" RENAME VALUE 'Refrigerant Recharge' TO 'Refrigerant / Freon Charging';
ALTER TYPE "ServiceType" ADD VALUE 'Diagnostics / Check-up';
ALTER TYPE "ServiceType" ADD VALUE 'Dismantle';

-- 2) Structured address columns on clients
ALTER TABLE "clients"
  ADD COLUMN "addressBlockLot" TEXT,
  ADD COLUMN "addressStreet" TEXT,
  ADD COLUMN "addressBarangay" TEXT,
  ADD COLUMN "addressLandmark" TEXT,
  ADD COLUMN "adminCreated" BOOLEAN NOT NULL DEFAULT false;

-- 3) Structured address columns on jobs
ALTER TABLE "jobs"
  ADD COLUMN "addressBlockLot" TEXT,
  ADD COLUMN "addressStreet" TEXT,
  ADD COLUMN "addressBarangay" TEXT,
  ADD COLUMN "addressLandmark" TEXT;

-- 4) Technician photo
ALTER TABLE "technicians" ADD COLUMN "photoUrl" TEXT;

-- 5) Service catalog media (basic vs deep comparison)
ALTER TABLE "service_catalog"
  ADD COLUMN "imageUrl" TEXT,
  ADD COLUMN "videoUrl" TEXT;
