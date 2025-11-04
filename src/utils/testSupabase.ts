import { supabase } from '../services/AuthService';

export async function testSupabaseConnection() {
  try {
    console.log('Testing Supabase connection...');
    
    // Test basic connection using products table (public access)
    const { error } = await supabase
      .from('products')
      .select('count')
      .limit(1);
    
    if (error) {
      console.error('Supabase connection error:', error);
      return false;
    }
    
    console.log('Supabase connection successful!');
    return true;
  } catch (error) {
    console.error('Supabase connection failed:', error);
    return false;
  }
}

// Test auth functionality
export async function testSupabaseAuth() {
  try {
    console.log('Testing Supabase auth...');
    
    const { data, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('Supabase auth error:', error);
      return false;
    }
    
    console.log('Supabase auth working!', data);
    return true;
  } catch (error) {
    console.error('Supabase auth test failed:', error);
    return false;
  }
}