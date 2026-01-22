-- ================================================
-- Function to increment model earnings
-- ================================================
CREATE OR REPLACE FUNCTION increment_model_earnings(
  model_id UUID,
  amount DECIMAL(10, 2)
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE profiles
  SET model_earnings = COALESCE(model_earnings, 0) + amount
  WHERE id = model_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION increment_model_earnings TO authenticated;
