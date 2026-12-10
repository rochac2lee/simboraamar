CREATE TABLE IF NOT EXISTS wedding_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  couple TEXT NOT NULL,
  date_iso TEXT NOT NULL,
  date_label TEXT NOT NULL,
  welcome TEXT NOT NULL,
  dress_code_title TEXT NOT NULL,
  dress_code_description TEXT NOT NULL,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  palette JSONB NOT NULL DEFAULT '[]'::jsonb,
  hero_image_url TEXT,
  story_image_url TEXT,
  chapel_image_url TEXT,
  reception_image_url TEXT,
  ceremony_name TEXT NOT NULL,
  ceremony_time TEXT NOT NULL,
  ceremony_address TEXT NOT NULL,
  ceremony_lat DOUBLE PRECISION NOT NULL,
  ceremony_lng DOUBLE PRECISION NOT NULL,
  reception_name TEXT NOT NULL,
  reception_time TEXT NOT NULL,
  reception_address TEXT NOT NULL,
  reception_lat DOUBLE PRECISION NOT NULL,
  reception_lng DOUBLE PRECISION NOT NULL,
  rsvp_max_companions INTEGER NOT NULL DEFAULT 5,
  rsvp_menu_options JSONB NOT NULL DEFAULT '[]'::jsonb,
  rsvp_success_message TEXT NOT NULL DEFAULT 'Obrigado por confirmar sua presença!'
);

CREATE TABLE IF NOT EXISTS schedule_items (
  id SERIAL PRIMARY KEY,
  time_label TEXT NOT NULL,
  description TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS story_chapters (
  id SERIAL PRIMARY KEY,
  year_label TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS gallery_images (
  id SERIAL PRIMARY KEY,
  url TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS people (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  description TEXT NOT NULL,
  photo_url TEXT,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS dress_code_tips (
  id SERIAL PRIMARY KEY,
  text TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS dress_code_images (
  id SERIAL PRIMARY KEY,
  url TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS travel_items (
  id SERIAL PRIMARY KEY,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  note TEXT NOT NULL,
  link_url TEXT,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS rsvp_invites (
  id SERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  guest_name TEXT NOT NULL,
  max_companions INTEGER NOT NULL DEFAULT 2
);

CREATE TABLE IF NOT EXISTS rsvp_responses (
  id SERIAL PRIMARY KEY,
  invite_id INTEGER NOT NULL REFERENCES rsvp_invites(id) ON DELETE CASCADE,
  attending BOOLEAN NOT NULL,
  companions INTEGER NOT NULL DEFAULT 0,
  menu_option TEXT,
  dietary_notes TEXT NOT NULL DEFAULT '',
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (invite_id)
);

CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  author TEXT NOT NULL,
  text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS faq_items (
  id SERIAL PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id TEXT PRIMARY KEY,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_schedule_sort ON schedule_items(sort_order);
CREATE INDEX IF NOT EXISTS idx_story_sort ON story_chapters(sort_order);
CREATE INDEX IF NOT EXISTS idx_gallery_sort ON gallery_images(sort_order);
CREATE INDEX IF NOT EXISTS idx_people_sort ON people(sort_order);
CREATE INDEX IF NOT EXISTS idx_travel_sort ON travel_items(sort_order);
CREATE INDEX IF NOT EXISTS idx_faq_sort ON faq_items(sort_order);
CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rsvp_invites_code ON rsvp_invites(code);
CREATE INDEX IF NOT EXISTS idx_rsvp_invites_name ON rsvp_invites(LOWER(guest_name));
