-- Fix RLS policies to allow user registration
-- This migration addresses the issue where users cannot insert their profile during registration

-- Drop existing users policies
DROP POLICY IF EXISTS "Users can manage own profile" ON users;

-- Create separate policies for different operations
-- Allow authenticated users to insert their own profile (for registration)
CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT WITH CHECK (auth.uid()::text = id);

-- Allow users to view their own profile
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid()::text = id);

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid()::text = id);

-- Allow users to delete their own profile (optional)
CREATE POLICY "Users can delete own profile" ON users
  FOR DELETE USING (auth.uid()::text = id);

-- Admin policies (if needed)
CREATE POLICY "Service role can manage all users" ON users
  FOR ALL USING (auth.role() = 'service_role');