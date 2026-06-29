-- Aldyad workflow pipeline — per-job stage tracking
-- Backward-compatible: all new columns are nullable. Existing jobs default to
-- the B2C variant in the app when workflowMode is null.

ALTER TABLE "jobs"
  ADD COLUMN "workflowMode" TEXT,
  ADD COLUMN "workflowStages" JSONB,
  ADD COLUMN "serviceReport" JSONB;
