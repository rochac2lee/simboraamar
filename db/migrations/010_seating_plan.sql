ALTER TABLE wedding_settings
  ADD COLUMN IF NOT EXISTS seating_plan JSONB NOT NULL DEFAULT '{"tables":[],"nextTableId":1}'::jsonb;