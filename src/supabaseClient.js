import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://idkazsynqzlivnynmhvb.supabase.co';
const supabaseAnonKey = 'sb_publishable_t_qQYI7oQ3g7hD0n8EJ5sA_TAx13opE'; // Paste your full publishable key here

export const supabase = createClient(supabaseUrl, supabaseAnonKey);