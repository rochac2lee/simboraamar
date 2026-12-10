ALTER TABLE wedding_settings
  ADD COLUMN IF NOT EXISTS suppliers JSONB NOT NULL DEFAULT '[]'::jsonb;