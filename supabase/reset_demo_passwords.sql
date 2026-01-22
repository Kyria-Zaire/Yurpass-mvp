-- ================================================
-- Reset passwords for demo accounts
-- ================================================
-- IMPORTANT: This is for DEMO/TEST only!
-- Password will be: demo2025
-- Run this in Supabase SQL Editor

-- Note: You need to reset passwords via Supabase Dashboard
-- Go to: Authentication → Users → Click on user → Reset Password

-- OR use Supabase Auth Admin API (requires admin privileges)

-- This file is a reminder that you need to:
-- 1. Go to Supabase Dashboard
-- 2. Authentication → Users
-- 3. Find model@yurpass.com and admin@yurpass.com
-- 4. Click "Reset Password" or "Change Password"
-- 5. Set password to: demo2025 (or whatever you want)

-- Verify users exist:
SELECT
  id,
  email,
  created_at
FROM auth.users
WHERE email IN ('model@yurpass.com', 'admin@yurpass.com', 'kyriamambu1@gmail.com');
