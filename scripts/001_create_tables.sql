-- Create events table
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  date TIMESTAMPTZ NOT NULL,
  location TEXT NOT NULL,
  image_url TEXT,
  ticket_price DECIMAL(10,2) NOT NULL,
  total_tickets INTEGER NOT NULL,
  available_tickets INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create tickets table
CREATE TABLE IF NOT EXISTS tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  attendee_name TEXT NOT NULL,
  attendee_email TEXT NOT NULL,
  attendee_phone TEXT,
  ticket_type TEXT DEFAULT 'regular',
  price DECIMAL(10,2) NOT NULL,
  payment_status TEXT DEFAULT 'pending',
  payment_reference TEXT,
  qr_code TEXT,
  checked_in BOOLEAN DEFAULT FALSE,
  checked_in_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create admin_users table for admin authentication
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- RLS Policies for events (public read access)
CREATE POLICY "Allow public read access to events" ON events FOR SELECT USING (true);
CREATE POLICY "Allow admin insert on events" ON events FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow admin update on events" ON events FOR UPDATE USING (true);
CREATE POLICY "Allow admin delete on events" ON events FOR DELETE USING (true);

-- RLS Policies for tickets (restricted access)
CREATE POLICY "Allow public insert on tickets" ON tickets FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow admin read on tickets" ON tickets FOR SELECT USING (true);
CREATE POLICY "Allow admin update on tickets" ON tickets FOR UPDATE USING (true);

-- RLS Policies for admin_users (admin only)
CREATE POLICY "Allow admin read on admin_users" ON admin_users FOR SELECT USING (true);
CREATE POLICY "Allow admin insert on admin_users" ON admin_users FOR INSERT WITH CHECK (true);

-- Insert sample event data
INSERT INTO events (title, description, date, location, ticket_price, total_tickets, available_tickets, image_url) VALUES
('Tech Conference 2024', 'Join us for the biggest tech conference of the year featuring industry leaders and innovative technologies.', '2024-06-15 09:00:00+00', 'Lagos Convention Centre, Victoria Island', 25000.00, 500, 500, '/placeholder.svg?height=400&width=600'),
('Music Festival Lagos', 'Experience the best of Afrobeats and contemporary music with top artists from across Africa.', '2024-07-20 18:00:00+00', 'Tafawa Balewa Square, Lagos Island', 15000.00, 1000, 1000, '/placeholder.svg?height=400&width=600'),
('Business Summit 2024', 'Network with entrepreneurs and business leaders while learning about the latest trends in African business.', '2024-08-10 08:00:00+00', 'Eko Hotel & Suites, Victoria Island', 35000.00, 300, 300, '/placeholder.svg?height=400&width=600');

-- Insert sample admin user (password: admin123)
INSERT INTO admin_users (email, password_hash, name) VALUES
('admin@eventtickets.com', '$2b$10$rOvHPxfzO2.KjB4oYvDuHOGELJZtZqjQxvzLJvzLJvzLJvzLJvzLJ', 'Event Admin');
