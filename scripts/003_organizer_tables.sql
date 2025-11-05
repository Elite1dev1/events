-- Create organizers table for event creators
CREATE TABLE IF NOT EXISTS organizers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Add organizer_id to events table
ALTER TABLE events ADD COLUMN IF NOT EXISTS organizer_id UUID REFERENCES organizers(id) ON DELETE CASCADE;

-- Create organizer_sessions table for auth tokens
CREATE TABLE IF NOT EXISTS organizer_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id UUID NOT NULL REFERENCES organizers(id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP DEFAULT NOW() + INTERVAL '7 days'
);

-- Add whatsapp_group_url to events
ALTER TABLE events ADD COLUMN IF NOT EXISTS whatsapp_group_url TEXT;

-- Create index on organizer_id in events table
CREATE INDEX IF NOT EXISTS idx_events_organizer_id ON events(organizer_id);

-- Create index on organizer_sessions token
CREATE INDEX IF NOT EXISTS idx_organizer_sessions_token ON organizer_sessions(token);

-- Enable RLS
ALTER TABLE organizers ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizer_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for organizers table
CREATE POLICY "Organizers can view their own profile"
  ON organizers FOR SELECT
  USING (id = auth.uid() OR email = current_setting('app.current_user_email', true)::text);

CREATE POLICY "Organizers can update their own profile"
  ON organizers FOR UPDATE
  USING (id = auth.uid() OR email = current_setting('app.current_user_email', true)::text);

-- RLS Policies for organizer_sessions
CREATE POLICY "Sessions are readable by organizer"
  ON organizer_sessions FOR SELECT
  USING (organizer_id = auth.uid() OR 
         organizer_id IN (SELECT id FROM organizers WHERE email = current_setting('app.current_user_email', true)::text));
