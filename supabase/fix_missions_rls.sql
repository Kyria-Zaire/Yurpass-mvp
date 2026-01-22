-- ================================================
-- RLS Policies for model_missions table
-- ================================================

-- Enable RLS
ALTER TABLE model_missions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Models can view their own missions" ON model_missions;
DROP POLICY IF EXISTS "Models can update their own missions" ON model_missions;
DROP POLICY IF EXISTS "Admins can view all missions" ON model_missions;
DROP POLICY IF EXISTS "Admins can insert missions" ON model_missions;
DROP POLICY IF EXISTS "Admins can update all missions" ON model_missions;
DROP POLICY IF EXISTS "Admins can delete missions" ON model_missions;

-- Policy: Models can view their own missions
CREATE POLICY "Models can view their own missions"
ON model_missions FOR SELECT
TO authenticated
USING (
  model_id IN (
    SELECT id FROM profiles WHERE user_id = auth.uid()
  )
);

-- Policy: Models can update their own missions (accept, complete)
CREATE POLICY "Models can update their own missions"
ON model_missions FOR UPDATE
TO authenticated
USING (
  model_id IN (
    SELECT id FROM profiles WHERE user_id = auth.uid()
  )
)
WITH CHECK (
  model_id IN (
    SELECT id FROM profiles WHERE user_id = auth.uid()
  )
);

-- Policy: Admins can view all missions
CREATE POLICY "Admins can view all missions"
ON model_missions FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

-- Policy: Admins can insert missions
CREATE POLICY "Admins can insert missions"
ON model_missions FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

-- Policy: Admins can update all missions
CREATE POLICY "Admins can update all missions"
ON model_missions FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);

-- Policy: Admins can delete missions
CREATE POLICY "Admins can delete missions"
ON model_missions FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
);
