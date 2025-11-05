-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'NGN',
  payment_method TEXT,
  reference TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX idx_payments_ticket_id ON payments(ticket_id);
CREATE INDEX idx_payments_reference ON payments(reference);

-- Enable RLS for payments table
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for payments
CREATE POLICY "Allow admin read on payments" ON payments FOR SELECT USING (true);
CREATE POLICY "Allow insert on payments" ON payments FOR INSERT WITH CHECK (true);

-- Add payment_reference column to tickets table if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'tickets' AND column_name = 'payment_reference') THEN
    ALTER TABLE tickets ADD COLUMN payment_reference TEXT;
    CREATE INDEX idx_tickets_payment_reference ON tickets(payment_reference);
  END IF;
END $$;
