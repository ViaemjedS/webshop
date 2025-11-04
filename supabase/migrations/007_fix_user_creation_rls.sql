-- Fix RLS policies to allow user creation after email confirmation
-- This migration ensures that users can create their profile after confirming their email

-- First, ensure RLS is enabled on users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies to start fresh
DROP POLICY IF EXISTS "Authenticated users can insert own profile" ON users;
DROP POLICY IF EXISTS "Users can view own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Users can delete own profile" ON users;
DROP POLICY IF EXISTS "Service role can manage all users" ON users;
DROP POLICY IF EXISTS "Admin users can view all profiles" ON users;

-- Create new comprehensive policies

-- 1. Allow authenticated users to insert their own profile
-- This is crucial for the email confirmation workflow
CREATE POLICY "users_insert_own" ON users
  FOR INSERT 
  TO authenticated
  WITH CHECK (
    auth.uid()::text = id
  );

-- 2. Allow users to view their own profile
CREATE POLICY "users_select_own" ON users
  FOR SELECT 
  TO authenticated
  USING (
    auth.uid()::text = id
  );

-- 3. Allow users to update their own profile
CREATE POLICY "users_update_own" ON users
  FOR UPDATE 
  TO authenticated
  USING (auth.uid()::text = id)
  WITH CHECK (auth.uid()::text = id);

-- 4. Allow users to delete their own profile (optional)
CREATE POLICY "users_delete_own" ON users
  FOR DELETE 
  TO authenticated
  USING (auth.uid()::text = id);

-- 5. Service role can manage all users (for admin operations and system tasks)
CREATE POLICY "users_service_role_all" ON users
  FOR ALL 
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 6. Allow anon role to insert users (for cases where user isn't authenticated yet)
-- This might be needed in some edge cases
CREATE POLICY "users_anon_insert" ON users
  FOR INSERT 
  TO anon
  WITH CHECK (true);

-- 7. Admin users can view all profiles
CREATE POLICY "users_admin_select_all" ON users
  FOR SELECT 
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid()::text 
      AND u.role = 'ADMIN'
    )
  );

-- Ensure the auth.users table has proper triggers for our users table
-- Create a function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- This function can be used to automatically create a user profile
  -- when a new auth.users record is created and email is confirmed
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user creation (optional, for future use)
-- DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
-- CREATE TRIGGER on_auth_user_created
--   AFTER INSERT ON auth.users
--   FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();