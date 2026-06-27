import { createClient } from '@supabase/supabase-js';
import { safeStorage } from './storageHelper';

// --- DATABASE SETUP INSTRUCTIONS ---
/*
  Run this SQL in your Supabase SQL Editor to create the necessary table:

  create table generated_prompts (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references auth.users not null,
    title text,
    genre text,
    style_tags text,
    advanced_meta text,
    lyrics_structure text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
  );

  alter table generated_prompts enable row level security;

  create policy "Users can see their own prompts"
  on generated_prompts for select
  using ( auth.uid() = user_id );

  create policy "Users can insert their own prompts"
  on generated_prompts for insert
  with check ( auth.uid() = user_id );

  create policy "Users can delete their own prompts"
  on generated_prompts for delete
  using ( auth.uid() = user_id );
*/

// Try to get config from Env Vars first, then safeStorage
const getSupabaseConfig = () => {
  const envUrl = process.env.SUPABASE_URL;
  const envKey = process.env.SUPABASE_ANON_KEY;
  
  const localUrl = safeStorage.getItem('sb_url');
  const localKey = safeStorage.getItem('sb_key');

  return {
    url: envUrl || localUrl || '',
    key: envKey || localKey || ''
  };
};

const config = getSupabaseConfig();

// We create the client. If URL/Key are empty, we provide placeholders to prevent
// immediate crash, but API calls will fail until configured.
export const supabase = createClient(
  config.url || 'https://placeholder.supabase.co', 
  config.key || 'placeholder-key'
);

// Helper to save credentials locally if user inputs them in UI
export const saveSupabaseConfigLocally = (url: string, key: string) => {
  safeStorage.setItem('sb_url', url);
  safeStorage.setItem('sb_key', key);
  window.location.reload(); // Reload to re-init client
};

export const clearSupabaseConfigLocally = () => {
  safeStorage.removeItem('sb_url');
  safeStorage.removeItem('sb_key');
  window.location.reload();
};
