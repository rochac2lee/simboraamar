ALTER TABLE wedding_settings
  ADD COLUMN IF NOT EXISTS location_label TEXT NOT NULL DEFAULT 'Curitiba, PR',
  ADD COLUMN IF NOT EXISTS meta_description TEXT NOT NULL DEFAULT 'Todos os detalhes para celebrar este dia conosco.',
  ADD COLUMN IF NOT EXISTS public_copy JSONB NOT NULL DEFAULT '{}'::jsonb;
