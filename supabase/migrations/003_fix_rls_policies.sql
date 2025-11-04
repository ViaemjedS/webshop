-- First, drop all existing policies to avoid conflicts
DROP POLICY IF EXISTS "Users can view own profile" ON users;
DROP POLICY IF EXISTS "Users can insert own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Admins can view all users" ON users;
DROP POLICY IF EXISTS "Admins can update any user" ON users;

DROP POLICY IF EXISTS "Everyone can view products" ON products;
DROP POLICY IF EXISTS "Admins can manage products" ON products;

DROP POLICY IF EXISTS "Users can view own orders" ON orders;
DROP POLICY IF EXISTS "Users can create own orders" ON orders;
DROP POLICY IF EXISTS "Admins can view all orders" ON orders;
DROP POLICY IF EXISTS "Admins can update any order" ON orders;

DROP POLICY IF EXISTS "Everyone can view visible messages" ON messages;
DROP POLICY IF EXISTS "Users can create own messages" ON messages;
DROP POLICY IF EXISTS "Users can view own messages" ON messages;
DROP POLICY IF EXISTS "Admins can view all messages" ON messages;
DROP POLICY IF EXISTS "Admins can update any message" ON messages;
DROP POLICY IF EXISTS "Admins can delete any message" ON messages;

-- Disable RLS temporarily to avoid recursion issues
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;

-- Create a function to check if current user is admin (to avoid recursion)
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  -- Check if the current user has admin role in auth.users metadata
  -- This avoids querying the users table directly
  RETURN (
    SELECT COALESCE(
      (auth.jwt() ->> 'user_metadata' ->> 'role')::text = 'ADMIN',
      false
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Re-enable RLS with simpler policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Simple users table policies (no recursion)
CREATE POLICY "Users can manage own profile" ON users
  FOR ALL USING (auth.uid()::text = id);

-- Products table policies
CREATE POLICY "Everyone can view products" ON products
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can manage products" ON products
  FOR ALL USING (auth.role() = 'authenticated');

-- Orders table policies
CREATE POLICY "Users can manage own orders" ON orders
  FOR ALL USING (auth.uid()::text = user_id);

-- Messages table policies
CREATE POLICY "Everyone can view visible messages" ON messages
  FOR SELECT USING (is_visible = true OR auth.uid()::text = user_id);

CREATE POLICY "Authenticated users can create messages" ON messages
  FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own messages" ON messages
  FOR UPDATE USING (auth.uid()::text = user_id);