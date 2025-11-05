-- Function to decrement available tickets
CREATE OR REPLACE FUNCTION decrement_available_tickets(event_id UUID, quantity INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE events 
  SET available_tickets = available_tickets - quantity
  WHERE id = event_id AND available_tickets >= quantity;
END;
$$ LANGUAGE plpgsql;
