ALTER TABLE wedding_settings
  ADD COLUMN IF NOT EXISTS dress_code_women_colors JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS dress_code_men_colors JSONB NOT NULL DEFAULT '[]'::jsonb;

UPDATE wedding_settings
SET dress_code_women_colors = '[
  {"name":"Rosa claro","hex":"#F2B8C6"},
  {"name":"Lilás","hex":"#B8A9D4"},
  {"name":"Terracota","hex":"#D4845F"},
  {"name":"Mostarda","hex":"#C9A227"}
]'::jsonb
WHERE id = 1 AND dress_code_women_colors = '[]'::jsonb;

UPDATE wedding_settings
SET dress_code_men_colors = '[
  {"name":"Cinza","hex":"#8A8A88"},
  {"name":"Bege","hex":"#D4C4A8"},
  {"name":"Branco","hex":"#FFFFFF"},
  {"name":"Azul marinho","hex":"#1E3A5F"}
]'::jsonb
WHERE id = 1 AND dress_code_men_colors = '[]'::jsonb;
