-- Fix infinite recursion in RLS policies
-- Remove the problematic admin policy that causes recursion

-- Drop all existing policies first
DROP POLICY IF EXISTS "Authenticated users can insert own profile" ON users;
DROP POLICY IF EXISTS "Users can view own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Users can delete own profile" ON users;
DROP POLICY IF EXISTS "Service role can manage all users" ON users;
DROP POLICY IF EXISTS "Admin users can view all profiles" ON users;

-- Create simple, non-recursive policies
-- Allow authenticated users to insert their own profile
CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT 
  WITH CHECK (auth.uid()::text = id);

-- Allow users to view their own profile
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT 
  USING (auth.uid()::text = id);

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE 
  USING (auth.uid()::text = id);

-- Allow users to delete their own profile
CREATE POLICY "Users can delete own profile" ON users
  FOR DELETE 
  USING (auth.uid()::text = id);

-- Service role bypass (for server-side operations)
CREATE POLICY "Service role bypass" ON users
  FOR ALL 
  USING (auth.role() = 'service_role');