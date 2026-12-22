import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabaseTypes';

const SUPABASE_URL = "https://cdxuygyjgnktpzlxkknf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNkeHV5Z3lqZ25rdHB6bHhra25mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEzOTQ2MDMsImV4cCI6MjA3Njk3MDYwM30.2UgPqew5nHyEDx1ci1hqB7kqlApKhPzfAF_cfyfNTQI";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});
