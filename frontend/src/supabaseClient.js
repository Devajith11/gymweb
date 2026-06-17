import { createClient } from '@supabase/supabase-js';

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Returns null when .env values are placeholders (no project configured yet)
const isConfigured =
  supabaseUrl  && !supabaseUrl.includes('your-project-id') &&
  supabaseAnon && !supabaseAnon.includes('your-anon-public-key');

export const supabase = isConfigured
  ? createClient(supabaseUrl, supabaseAnon)
  : null;

export const supabaseConfigured = !!isConfigured;
