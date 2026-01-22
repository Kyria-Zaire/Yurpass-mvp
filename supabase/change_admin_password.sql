-- ================================================
-- Change Admin Password Directly
-- ================================================
-- This will change the password for admin@yurpass.com to: demo2025
-- Run this in Supabase SQL Editor

-- Update password for admin user
-- Note: Supabase uses bcrypt hashing, so we need to use the auth.users table carefully

-- Method 1: Using Supabase's built-in function (RECOMMENDED)
-- You need to run this as a Supabase admin

-- First, let's verify the admin user exists
SELECT id, email, created_at
FROM auth.users
WHERE email = 'admin@yurpass.com';

-- To change password via SQL, use this approach:
-- Unfortunately, you cannot directly set encrypted passwords via SQL for security reasons.
-- You MUST use one of these methods:

-- OPTION A: Use Supabase Dashboard (EASIEST FOR DEMO)
-- 1. Stay in the user panel on the right
-- 2. Scroll down to find "Update user" or "Change password" section
-- 3. Enter new password: demo2025

-- OPTION B: Use Supabase Auth Admin API via SQL Editor
-- Run this function to send a password reset email:
SELECT auth.send_password_reset_email('admin@yurpass.com');

-- OPTION C: For demo purposes, create a NEW admin account with known password
-- (Use this if you can't access the email)

-- Delete old admin if needed (CAREFUL!)
-- DELETE FROM auth.users WHERE email = 'admin@yurpass.com';

-- Then create new one via your /register page or Supabase Dashboard "Add user" button
-- Email: admin@yurpass.com
-- Password: demo2025
-- Then run the SQL to give admin role:
-- UPDATE profiles SET role = 'admin' WHERE email = 'admin@yurpass.com';
