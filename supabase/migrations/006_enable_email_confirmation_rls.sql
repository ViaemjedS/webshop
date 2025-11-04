-- Enable proper RLS policies for email confirmation workflow
-- This migration ensures that authenticated users can create their profile after email confirmation

-- Drop existing users policies
DROP POLICY IF EXISTS "Users can insert own profile" ON users;
DROP POLICY IF EXISTS "Users can view own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Users can delete own profile" ON users;
DROP POLICY IF EXISTS "Service role can manage all users" ON users;

-- Create comprehensive policies for users table
-- Allow authenticated users to insert their own profile (for post-confirmation registration)
CREATE POLICY "Authenticated users can insert own profile" ON users
  FOR INSERT 
  WITH CHECK (
    auth.uid()::text = id AND 
    auth.role() = 'authenticated'
  );

-- Allow users to view their own profile
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT 
  USING (auth.uid()::text = id);

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE 
  USING (auth.uid()::text = id)
  WITH CHECK (auth.uid()::text = id);

-- Allow users to delete their own profile (optional)
CREATE POLICY "Users can delete own profile" ON users
  FOR DELETE 
  USING (auth.uid()::text = id);

-- Service role can manage all users (for admin operations)
CREATE POLICY "Service role can manage all users" ON users
  FOR ALL 
  USING (auth.role() = 'service_role');

-- Admin users can view all profiles (if needed)
CREATE POLICY "Admin users can view all profiles" ON users
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = auth.uid()::text 
      AND u.role = 'ADMIN'
    )
  );