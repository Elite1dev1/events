-- Fix RLS policies to allow public read access to events and tickets

-- Drop existing RLS policies
DROP POLICY IF EXISTS "Allow public read access to events" ON events;
DROP POLICY IF EXISTS "Allow public insert on tickets" ON tickets;

-- Create new policies for public read access
CREATE POLICY "Public can read events" ON events
  FOR SELECT
  USING (true);

CREATE POLICY "Public can insert tickets" ON tickets
  FOR INSERT
  WITH CHECK (true);

-- Ensure admin policies remain intact
CREATE POLICY "Admin can manage events" ON events
  FOR ALL
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can view all tickets" ON tickets
  FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can update tickets" ON tickets
  FOR UPDATE
  USING (auth.role() = 'authenticated');
